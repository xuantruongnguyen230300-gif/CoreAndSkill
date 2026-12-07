using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;

// Thêm MỘT sản phẩm — lệnh của đường NHẬP tệp (cột suy từ hàm dựng này, ADR-0158 quyết định 1: CropSpeciesId là cột tra cứu `cropSpeciesCode`, IsActive bị loại
// trừ) và của thư viện mẫu. Endpoint POST nhận nhiều dòng — CreateAgriProductsCommand. docs/contracts/du-an/agri-products.md §3, §7.
public sealed record CreateAgriProductCommand(
    Guid CropSpeciesId,
    string Code,
    string Name,
    string Unit,
    bool IsActive = true) : ICommand<CreatedIdDto>;

// POST /api/v1/nong-nghiep/agri-products — NHIỀU dòng của cùng một loài, trọn hoặc không (SPN-BR-03).
public sealed record CreateAgriProductsCommand(
    Guid CropSpeciesId,
    IReadOnlyList<AgriProductRow>? Items) : ICommand<CreatedIdsDto>;

// PUT /api/v1/nong-nghiep/agri-products/{id}.
public sealed record UpdateAgriProductCommand(
    Guid Id,
    Guid CropSpeciesId,
    string Code,
    string Name,
    string Unit,
    bool IsActive,
    string? Version) : ICommand;

public sealed record DeleteAgriProductCommand(Guid Id) : ICommand;

internal static class AgriProductItemRules
{
    // Mỗi dòng: mã bắt buộc ≤ 50, tên bắt buộc ≤ 200, đơn vị tính bắt buộc và trong miền. Lỗi gắn vào đúng ô của đúng dòng — khoá fieldErrors dạng
    // Items[chỉ số từ 0].Code | Name | Unit (card agri-products.md §3). Viết tay một rule trên cả danh sách để giữ khoá đúng dạng.
    public static IRuleBuilderOptionsConditions<T, IReadOnlyList<AgriProductRow>> ItemRules<T>(
        this IRuleBuilder<T, IReadOnlyList<AgriProductRow>> rule)
        => rule
            .Custom((rows, context) =>
            {
                if (rows is null || rows.Count == 0)
                {
                    Fail(context, "Items", CommonErrors.Required.Code);
                    return;
                }

                if (rows.Count > AgriProductRules.MaxItems)
                    Fail(context, "Items", CommonErrors.MaxItems.Code, ("MaxItems", AgriProductRules.MaxItems));

                for (var i = 0; i < rows.Count; i++)
                {
                    var row = rows[i];
                    var prefix = $"Items[{i}]";
                    if (row is null)
                    {
                        Fail(context, prefix, CommonErrors.Required.Code);
                        continue;
                    }

                    if (string.IsNullOrWhiteSpace(row.Code))
                        Fail(context, prefix + ".Code", CommonErrors.Required.Code);
                    else if (row.Code.Length > CatalogRules.CodeMaxLength)
                        Fail(context, prefix + ".Code", CommonErrors.MaxLength.Code, ("MaxLength", CatalogRules.CodeMaxLength));

                    if (string.IsNullOrWhiteSpace(row.Name))
                        Fail(context, prefix + ".Name", CommonErrors.Required.Code);
                    else if (row.Name.Length > CatalogRules.NameMaxLength)
                        Fail(context, prefix + ".Name", CommonErrors.MaxLength.Code, ("MaxLength", CatalogRules.NameMaxLength));

                    if (string.IsNullOrWhiteSpace(row.Unit))
                        Fail(context, prefix + ".Unit", CommonErrors.Required.Code);
                    else if (!CatalogUnits.TryNormalizeYieldUnit(row.Unit, out _))
                        Fail(context, prefix + ".Unit", CommonErrors.Format.Code);
                }
            });

    // Câu hiển thị không nằm ở BE (luật R8): thông điệp của failure chỉ là chính mã; ra dây chỉ có mã và tham số trong allowlist.
    private static void Fail<T>(ValidationContext<T> context, string property, string code, (string Name, int Value)? param = null)
    {
        var failure = new ValidationFailure(property, code) { ErrorCode = code };
        if (param is { } p)
            failure.FormattedMessagePlaceholderValues = new Dictionary<string, object> { [p.Name] = p.Value };

        context.AddFailure(failure);
    }
}

internal sealed class CreateAgriProductCommandValidator : AbstractValidator<CreateAgriProductCommand>
{
    public CreateAgriProductCommandValidator()
    {
        RuleFor(x => x.CropSpeciesId).RequiredId();
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Unit).YieldUnitRules();
    }
}

internal sealed class CreateAgriProductsCommandValidator : AbstractValidator<CreateAgriProductsCommand>
{
    public CreateAgriProductsCommandValidator()
    {
        RuleFor(x => x.CropSpeciesId).RequiredId();
        RuleFor(x => x.Items!).ItemRules();
    }
}

internal sealed class UpdateAgriProductCommandValidator : AbstractValidator<UpdateAgriProductCommand>
{
    public UpdateAgriProductCommandValidator()
    {
        RuleFor(x => x.CropSpeciesId).RequiredId();
        RuleFor(x => x.Code).CodeRules();
        RuleFor(x => x.Name).NameRules();
        RuleFor(x => x.Unit).YieldUnitRules();
    }
}

internal static class AgriProductParent
{
    // Lỗi của ô Loài; null khi hợp lệ.
    public static async Task<Error?> CheckAsync(ICropSpeciesLookup lookup, Guid cropSpeciesId, CancellationToken ct)
    {
        var state = await lookup.FindAsync(cropSpeciesId, ct);
        if (state is null)
            return AgriProductErrors.CropSpeciesNotFound;

        return state.IsActive ? null : AgriProductErrors.CropSpeciesInactive;
    }
}

internal sealed class CreateAgriProductCommandHandler(IAgriProductRepository products, ICropSpeciesLookup species, IAuditTrail audit)
    : IRequestHandler<CreateAgriProductCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(CreateAgriProductCommand command, CancellationToken ct)
    {
        var created = AgriProduct.Create(command.CropSpeciesId, command.Code, command.Name, command.Unit, command.IsActive);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        var product = created.Value;
        var errors = new List<(string, Error)>();

        if (await AgriProductParent.CheckAsync(species, command.CropSpeciesId, ct) is { } parentError)
            errors.Add(("CropSpeciesId", parentError));

        if (await products.CodeTakenAsync(product.Code, null, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", product.Code))));

        if (errors.Count > 0)
            return Result.Failure<CreatedIdDto>(CatalogFailures.At(errors));

        await products.AddAsync(product, ct);
        audit.Record(CatalogAudit.Of(AgriProductRules.AuditSlug, CatalogAudit.Create, product.Id, product.Code, new { code = product.Code, name = product.Name }));
        return Result.Success(new CreatedIdDto(product.Id));
    }
}

// Nhiều dòng một lần — TRỌN HOẶC KHÔNG (SPN-BR-03): gom lỗi của MỌI dòng rồi mới ghi; một dòng sai thì không dòng nào được thêm (giao dịch của lệnh cũng huỷ).
internal sealed class CreateAgriProductsCommandHandler(IAgriProductRepository products, ICropSpeciesLookup species, IAuditTrail audit)
    : IRequestHandler<CreateAgriProductsCommand, Result<CreatedIdsDto>>
{
    public async Task<Result<CreatedIdsDto>> Handle(CreateAgriProductsCommand command, CancellationToken ct)
    {
        var rows = command.Items!;
        var errors = new List<(string, Error)>();

        if (await AgriProductParent.CheckAsync(species, command.CropSpeciesId, ct) is { } parentError)
            errors.Add(("CropSpeciesId", parentError));

        var entities = new List<AgriProduct>(rows.Count);
        for (var i = 0; i < rows.Count; i++)
        {
            var created = AgriProduct.Create(command.CropSpeciesId, rows[i].Code, rows[i].Name, rows[i].Unit, rows[i].IsActive);
            if (created.IsFailure)
                return Result.Failure<CreatedIdsDto>(created.Error!);

            entities.Add(created.Value);
        }

        // Mã lặp trong CÙNG yêu cầu (không phân biệt hoa thường): gắn vào dòng đứng sau.
        var seen = new HashSet<string>(StringComparer.Ordinal);
        for (var i = 0; i < entities.Count; i++)
        {
            if (!seen.Add(entities[i].CodeKey))
                errors.Add(($"Items[{i}].Code", CatalogErrors.CodeRepeated.WithParams(("Code", entities[i].Code))));
        }

        // Mã trùng bản chưa xoá của đơn vị — MỘT truy vấn cho cả lô.
        var taken = await products.FindTakenCodesAsync(entities.Select(e => e.Code).ToList(), ct);
        if (taken.Count > 0)
        {
            var takenKeys = taken.Select(code => CatalogEntity.ToCodeKey(code.Trim())).ToHashSet(StringComparer.Ordinal);
            for (var i = 0; i < entities.Count; i++)
            {
                if (takenKeys.Contains(entities[i].CodeKey))
                    errors.Add(($"Items[{i}].Code", CatalogErrors.CodeTaken.WithParams(("Code", entities[i].Code))));
            }
        }

        if (errors.Count > 0)
            return Result.Failure<CreatedIdsDto>(CatalogFailures.At(errors));

        foreach (var entity in entities)
        {
            await products.AddAsync(entity, ct);
            audit.Record(CatalogAudit.Of(AgriProductRules.AuditSlug, CatalogAudit.Create, entity.Id, entity.Code, new { code = entity.Code, name = entity.Name }));
        }

        return Result.Success(new CreatedIdsDto(entities.Select(e => e.Id).ToList()));
    }
}

internal sealed class UpdateAgriProductCommandHandler(IAgriProductRepository products, ICropSpeciesLookup species, IAuditTrail audit)
    : IRequestHandler<UpdateAgriProductCommand, Result>
{
    public async Task<Result> Handle(UpdateAgriProductCommand command, CancellationToken ct)
    {
        var product = await products.FindByIdAsync(command.Id, ct);
        if (product is null)
            return Result.Failure(AgriProductErrors.NotFound);

        if (!uint.TryParse(command.Version, out var version))
            return Result.Failure(CommonErrors.ConcurrencyConflict);

        products.SetExpectedVersion(product, version);

        var speciesChanged = product.CropSpeciesId != command.CropSpeciesId;

        var updated = product.Update(command.CropSpeciesId, command.Code, command.Name, command.Unit, command.IsActive);
        if (updated.IsFailure)
            return updated;

        var errors = new List<(string, Error)>();

        // Loài Ngừng hoạt động chỉ bị từ chối khi ĐỔI sang nó (SPN-BR-04 cho đổi loài).
        if (speciesChanged && await AgriProductParent.CheckAsync(species, command.CropSpeciesId, ct) is { } parentError)
            errors.Add(("CropSpeciesId", parentError));

        if (await products.CodeTakenAsync(product.Code, product.Id, ct))
            errors.Add(("Code", CatalogErrors.CodeTaken.WithParams(("Code", product.Code))));

        if (errors.Count > 0)
            return Result.Failure(CatalogFailures.At(errors));

        audit.Record(CatalogAudit.Of(
            AgriProductRules.AuditSlug, CatalogAudit.Update, product.Id, product.Code, new { code = product.Code, name = product.Name, isActive = product.IsActive }));
        return Result.Success();
    }
}

internal sealed class DeleteAgriProductCommandHandler(IAgriProductRepository products, IAuditTrail audit)
    : IRequestHandler<DeleteAgriProductCommand, Result>
{
    public async Task<Result> Handle(DeleteAgriProductCommand command, CancellationToken ct)
    {
        var product = await products.FindByIdAsync(command.Id, ct);
        if (product is null)
            return Result.Failure(AgriProductErrors.NotFound);

        // CH-BR-07: còn nhóm sản xuất lấy sản phẩm làm Sản phẩm chính thì không xoá; cách thay thế là Ngừng hoạt động. Kế hoạch thu mua, phiếu thu mua, phiếu kho nông sản
        // (Pha 3–5) chưa có bảng.
        var groupCount = await products.CountProductionGroupsAsync(product.Id, ct);
        if (groupCount > 0)
            return Result.Failure(AgriProductErrors.InUse.WithParams(("Name", product.Name), ("ProductionGroupCount", groupCount)));

        product.Remove();
        audit.Record(CatalogAudit.Of(AgriProductRules.AuditSlug, CatalogAudit.Delete, product.Id, product.Code, new { code = product.Code, name = product.Name }));
        return Result.Success();
    }
}
