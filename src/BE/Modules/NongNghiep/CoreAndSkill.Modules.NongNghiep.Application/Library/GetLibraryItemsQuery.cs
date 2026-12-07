using System.Globalization;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Library;

// GET /api/v1/nong-nghiep/<tài-nguyên>/library — card docs/contracts/du-an/library.md §1. `ResourceKey` do controller của tài nguyên điền,
// không đi trên dây. `Filters`: bộ lọc riêng của hộp, tên trường → giá trị, controller lấy từ query string theo ILibraryResource.FilterFields.
public sealed record GetLibraryItemsQuery(
    string ResourceKey,
    string? Search = null,
    bool Added = false,
    IReadOnlyDictionary<string, string>? Filters = null,
    int Page = 1,
    int PageSize = 20) : IQuery<PagedList<LibraryItemDto>>;

// Một dòng của hộp. `Fields`: cột phụ riêng của tài nguyên (ILibraryResource.DisplayFields), giá trị chuỗi hay null.
public sealed record LibraryItemDto(string Key, string Code, string Name, IReadOnlyDictionary<string, string?> Fields, bool Added);

internal sealed class GetLibraryItemsQueryValidator : AbstractValidator<GetLibraryItemsQuery>
{
    public GetLibraryItemsQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.Search)
            .MaximumLength(LibraryRules.SearchMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

// Trang bản mẫu: lọc, tìm, phân trang TRONG BỘ NHỚ trên tệp đã nạp; chỉ tập `library_key` của đơn vị đọc bằng MỘT truy vấn (ADR-0178 quyết định 8).
internal sealed class GetLibraryItemsQueryHandler(ISampleLibrary library, IEnumerable<ILibraryResource> resources)
    : IRequestHandler<GetLibraryItemsQuery, Result<PagedList<LibraryItemDto>>>
{
    // Thứ tự theo code bằng so sánh văn hoá vi-VN (ADR-0178 hệ quả: không dùng collation core.vi_vn của SQL).
    private static readonly StringComparer CodeComparer = StringComparer.Create(CultureInfo.GetCultureInfo("vi-VN"), ignoreCase: false);

    public async Task<Result<PagedList<LibraryItemDto>>> Handle(GetLibraryItemsQuery query, CancellationToken ct)
    {
        var resource = LibraryResources.Require(resources, query.ResourceKey);
        var inherited = await resource.GetInheritedKeysAsync(ct);

        var search = TextFolding.Fold(query.Search?.Trim());
        var items = library.GetItems(resource.ResourceKey).AsEnumerable();

        items = items.Where(item => inherited.Contains(item.Key) == query.Added);

        if (search.Length > 0)
        {
            items = items.Where(item =>
                TextFolding.Fold(item.Code).Contains(search, StringComparison.Ordinal)
                || TextFolding.Fold(item.Name).Contains(search, StringComparison.Ordinal));
        }

        if (query.Filters is { Count: > 0 })
        {
            foreach (var field in resource.FilterFields)
            {
                if (!query.Filters.TryGetValue(field, out var wanted) || string.IsNullOrWhiteSpace(wanted))
                    continue;

                items = items.Where(item => string.Equals(ResolveField(resource, item, field).Value, wanted.Trim(), StringComparison.OrdinalIgnoreCase));
            }
        }

        var ordered = items
            .OrderBy(item => item.Code, CodeComparer)
            .ThenBy(item => item.Key, StringComparer.Ordinal)
            .ToList();

        var page = ordered
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(item => new LibraryItemDto(
                item.Key,
                item.Code,
                item.Name,
                DisplayFieldsOf(resource, item),
                inherited.Contains(item.Key)))
            .ToList();

        return Result.Success(new PagedList<LibraryItemDto>
        {
            Items = page,
            Page = query.Page,
            PageSize = query.PageSize,
            TotalCount = ordered.Count,
        });
    }

    // Giá trị một trường của bản mẫu: ở chính bản mẫu, hoặc — khi trường là `…Key` của một TỔ TIÊN — lấy lên theo chuỗi bản cha (sản phẩm → loài → nhóm: `cropGroupKey`
    // của sản phẩm là khoá nhóm của loài mẫu). Value null khi không có. ParentResourceKey là khoá tài nguyên mà trường `…Key` trỏ tới (để tra TÊN), null khi trường
    // không phải khoá cha. Chuỗi cha hữu hạn (tệp đã qua SampleLibraryIntegrity, không vòng) nên đệ quy dừng.
    private (string? Value, string? ParentResourceKey) ResolveField(ILibraryResource resource, SampleLibraryItem item, string field)
    {
        var direct = item.GetString(field);
        if (direct is not null)
            return (direct, resource.ParentKeyFields.TryGetValue(field, out var directParent) ? directParent : null);

        foreach (var (parentField, parentResourceKey) in resource.ParentKeyFields)
        {
            var parentKey = item.GetString(parentField);
            if (string.IsNullOrEmpty(parentKey))
                continue;

            var parentItem = library.GetItems(parentResourceKey).FirstOrDefault(i => string.Equals(i.Key, parentKey, StringComparison.Ordinal));
            var parentResource = resources.FirstOrDefault(r => string.Equals(r.ResourceKey, parentResourceKey, StringComparison.Ordinal));
            if (parentItem is null || parentResource is null)
                continue;

            var resolved = ResolveField(parentResource, parentItem, field);
            if (resolved.Value is not null)
                return resolved;
        }

        return (null, null);
    }

    // Cột phụ của một dòng hộp. Mỗi trường `…Key` trỏ tới bản cha còn kèm `…Name` — tên của bản cha mẫu — để hộp hiện "Nhóm cây trồng" mà không phải đọc
    // thư viện của tài nguyên khác (card library.md §1, `fields`).
    private Dictionary<string, string?> DisplayFieldsOf(ILibraryResource resource, SampleLibraryItem item)
    {
        var fields = new Dictionary<string, string?>(StringComparer.Ordinal);
        foreach (var field in resource.DisplayFields)
        {
            var (value, parentResourceKey) = ResolveField(resource, item, field);
            fields[field] = value;

            if (value is not null && parentResourceKey is not null && field.EndsWith("Key", StringComparison.Ordinal))
            {
                var parent = library.GetItems(parentResourceKey).FirstOrDefault(i => string.Equals(i.Key, value, StringComparison.Ordinal));
                fields[string.Concat(field.AsSpan(0, field.Length - 3), "Name")] = parent?.Name;
            }
        }

        return fields;
    }
}

// Tra hiện thực của tài nguyên theo khoá — một khoá không có hiện thực là LỖI LẬP TRÌNH (controller truyền khoá do chính nó khai), không phải lỗi
// người dùng, nên ném chứ không trả Result.
internal static class LibraryResources
{
    public static ILibraryResource Require(IEnumerable<ILibraryResource> resources, string resourceKey)
        => resources.FirstOrDefault(r => string.Equals(r.ResourceKey, resourceKey, StringComparison.Ordinal))
           ?? throw new InvalidOperationException(
               $"Tài nguyên '{resourceKey}' chưa đăng ký ILibraryResource — thêm hiện thực ở Infrastructure và đăng ký trong AddNongNghiepInfrastructure.");
}
