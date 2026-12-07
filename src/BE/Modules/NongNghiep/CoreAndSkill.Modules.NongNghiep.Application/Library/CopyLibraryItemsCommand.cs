using System.Text.Json;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Library;

// POST /api/v1/nong-nghiep/<tài-nguyên>/library/copy — card docs/contracts/du-an/library.md §2. `ResourceKey` do controller điền.
public sealed record CopyLibraryItemsCommand(string ResourceKey, IReadOnlyList<string> Keys) : ICommand<CopyLibraryResultDto>;

public sealed record CopiedLibraryItemDto(string Key, Guid Id);

// `AddedCount` gồm cả bản cha được sao kèm; KHÔNG tính khoá bỏ qua vì đơn vị đã kế thừa.
public sealed record CopyLibraryResultDto(int AddedCount, IReadOnlyList<CopiedLibraryItemDto> Items);

internal sealed class CopyLibraryItemsCommandValidator : AbstractValidator<CopyLibraryItemsCommand>
{
    public CopyLibraryItemsCommandValidator()
    {
        // Danh sách null hay rỗng cùng là REQUIRED; MaximumItems, DistinctItems cho null đi qua nên không dẫm lên nhau.
        RuleFor(x => x.Keys)
            .Must(keys => keys is { Count: > 0 }).WithErrorCode(CommonErrors.Required.Code)
            .MaximumItems(LibraryRules.MaxKeysPerCopy)
            .DistinctItems(key => key)
            .Must(keys => keys is null || keys.All(key => !string.IsNullOrWhiteSpace(key) && key.Length <= LibraryRules.KeyMaxLength))
            .WithErrorCode(CommonErrors.Format.Code);
    }
}

// Luật sao chép của ADR-0178 quyết định 8, viết MỘT lần cho mọi tài nguyên — phần riêng (dựng entity, kiểm mã trùng, tra id) ở ILibraryResource:
//   1. Khoá không có trong tệp → ITEM_NOT_FOUND, không thêm gì.
//   2. Khoá đơn vị đã kế thừa → bỏ qua, không lỗi, không tính vào AddedCount (hai người cùng bấm trên hai trình duyệt).
//   3. Bản mẫu có bản cha (`…Key`): dùng bản của đơn vị mang `library_key` của cha; chưa có thì SAO LUÔN cha trong cùng lượt — cha dựng TRƯỚC con.
//   4. Mã của MỌI bản sẽ thêm (kể cả cha) trùng một bản chưa xoá của đơn vị → CODE_TAKEN, mọi mã trùng, KHÔNG thêm gì (LCT-AC-04.3).
//   5. Mỗi bản qua validator của lệnh *Thêm* (trong ILibraryResource.AddAsync); một bản hỏng là cả lượt hỏng.
//   6. Lưu một lần; thua ca đua trên `library_key` → ALREADY_ADDED (409). Trọn hoặc không nhờ TransactionBehavior của lệnh.
//   7. Một dòng nhật ký hoạt động cho cả lần sao chép (CH-BR-12), ghi SAU khi lưu thành công: lượt thua ca đua gỡ sạch bộ theo dõi, dòng ghi trước sẽ mất.
internal sealed class CopyLibraryItemsCommandHandler(
    ISampleLibrary library,
    IEnumerable<ILibraryResource> resources,
    ILibraryStoreSession store,
    IAuditTrail audit)
    : IRequestHandler<CopyLibraryItemsCommand, Result<CopyLibraryResultDto>>
{
    private sealed record Planned(ILibraryResource Resource, SampleLibraryItem Item);

    private sealed class Plan
    {
        public List<Planned> Entries { get; } = [];

        public HashSet<(string Resource, string Key)> Seen { get; } = [];

        // Bản cha ĐÃ có ở đơn vị — id tra được bằng library_key.
        public Dictionary<(string Resource, string Key), Guid> ExistingParents { get; } = [];
    }

    public async Task<Result<CopyLibraryResultDto>> Handle(CopyLibraryItemsCommand command, CancellationToken ct)
    {
        var resource = LibraryResources.Require(resources, command.ResourceKey);

        // 1. Khoá lạ.
        var byKey = library.GetItems(resource.ResourceKey).ToDictionary(item => item.Key, StringComparer.Ordinal);
        var unknown = command.Keys.Where(key => !byKey.ContainsKey(key)).ToList();
        if (unknown.Count > 0)
            return Result.Failure<CopyLibraryResultDto>(LibraryErrors.ItemNotFound.WithParams(("Keys", string.Join(", ", unknown))));

        // 2. Khoá đã kế thừa — bỏ qua.
        var inherited = await resource.GetInheritedKeysAsync(ct);
        var wanted = command.Keys.Where(key => !inherited.Contains(key)).Select(key => byKey[key]).ToList();
        if (wanted.Count == 0)
            return Result.Success(new CopyLibraryResultDto(0, []));

        // 3. Kế hoạch: cha trước con.
        var plan = new Plan();
        foreach (var item in wanted)
            await PlanAsync(resource, item, plan, ct);

        // 4. Mã trùng — gom mọi tài nguyên trong kế hoạch, báo trọn.
        var taken = new List<string>();
        foreach (var group in plan.Entries.GroupBy(entry => entry.Resource))
        {
            taken.AddRange(await group.Key.FindTakenCodesAsync(group.Select(entry => entry.Item.Code).ToList(), ct));
        }

        if (taken.Count > 0)
        {
            return Result.Failure<CopyLibraryResultDto>(
                LibraryErrors.CodeTaken.WithParams(("Codes", string.Join(", ", taken.Distinct(StringComparer.OrdinalIgnoreCase)))));
        }

        // 5. Dựng từng bản.
        var createdIds = new Dictionary<(string Resource, string Key), Guid>();
        foreach (var (res, item) in plan.Entries.Select(entry => (entry.Resource, entry.Item)))
        {
            var parentIds = new Dictionary<string, Guid>(StringComparer.Ordinal);
            foreach (var (field, parentResourceKey) in res.ParentKeyFields)
            {
                var parentKey = item.GetString(field);
                if (string.IsNullOrEmpty(parentKey))
                    continue;

                if (createdIds.TryGetValue((parentResourceKey, parentKey), out var parentId)
                    || plan.ExistingParents.TryGetValue((parentResourceKey, parentKey), out parentId))
                {
                    parentIds[field] = parentId;
                }
            }

            var added = await res.AddAsync(item, parentIds, ct);
            if (added.IsFailure)
                return Result.Failure<CopyLibraryResultDto>(added.Error!);

            createdIds[(res.ResourceKey, item.Key)] = added.Value;
        }

        // 6. Lưu một lần.
        if (!await store.FlushAsync(ct))
            return Result.Failure<CopyLibraryResultDto>(LibraryErrors.AlreadyAdded);

        // 7. Nhật ký.
        audit.Record(new AuditEntry(
            NongNghiepAuditActions.LibraryCopy,
            NongNghiepAuditActions.LibraryTarget,
            resource.ResourceKey,
            AfterValueJson: JsonSerializer.Serialize(new
            {
                addedCount = plan.Entries.Count,
                keys = plan.Entries.Select(entry => $"{entry.Resource.ResourceKey}:{entry.Item.Key}").ToList(),
            })));

        return Result.Success(new CopyLibraryResultDto(
            plan.Entries.Count,
            plan.Entries
                .Select(entry => new CopiedLibraryItemDto(entry.Item.Key, createdIds[(entry.Resource.ResourceKey, entry.Item.Key)]))
                .ToList()));
    }

    // Xếp một bản mẫu vào kế hoạch SAU cha của nó (duyệt hậu thứ tự). Một bản đã có trong kế hoạch thì bỏ qua — hai bản cùng cha chỉ sao cha một lần.
    private async Task PlanAsync(ILibraryResource resource, SampleLibraryItem item, Plan plan, CancellationToken ct)
    {
        if (!plan.Seen.Add((resource.ResourceKey, item.Key)))
            return;

        foreach (var (field, parentResourceKey) in resource.ParentKeyFields)
        {
            var parentKey = item.GetString(field);
            if (string.IsNullOrEmpty(parentKey))
                continue;

            var parentResource = LibraryResources.Require(resources, parentResourceKey);
            var existing = await parentResource.FindIdsByLibraryKeysAsync([parentKey], ct);
            if (existing.TryGetValue(parentKey, out var existingId))
            {
                plan.ExistingParents[(parentResourceKey, parentKey)] = existingId;
                continue;
            }

            // Tệp thật đã qua SampleLibraryIntegrity — bản cha có mặt; vắng là lỗi lập trình, không phải lỗi người dùng.
            var parentItem = library.GetItems(parentResourceKey).FirstOrDefault(i => string.Equals(i.Key, parentKey, StringComparison.Ordinal))
                ?? throw new InvalidOperationException(
                    $"Bản mẫu '{item.Key}' của '{resource.ResourceKey}' trỏ {field} = '{parentKey}' nhưng thư viện '{parentResourceKey}' không có khoá đó.");

            await PlanAsync(parentResource, parentItem, plan, ct);
        }

        plan.Entries.Add(new Planned(resource, item));
    }
}
