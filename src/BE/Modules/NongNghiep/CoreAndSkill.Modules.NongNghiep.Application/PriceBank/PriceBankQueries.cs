using System.Globalization;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.PriceBank;

// GET /api/v1/nong-nghiep/price-bank — docs/contracts/du-an/price-bank.md §1. KHÔNG dùng khuôn ICatalogListQuery: dòng giá không có `source`, allowlist sortBy riêng, mặc định `code`.
public sealed record GetPriceBankListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    bool? IsActive = null,
    string? MaterialGroup = null,
    string? MaterialClass = null) : IQuery<PagedList<PriceBankItemDto>>;

public sealed record GetPriceBankItemByIdQuery(Guid Id) : IQuery<PriceBankItemDto>;

internal sealed class GetPriceBankListQueryValidator : AbstractValidator<GetPriceBankListQuery>
{
    public GetPriceBankListQueryValidator()
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || PriceBankRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.MaterialGroup).FilterChoice(DiseaseChoices.PriceMaterialGroups);
        RuleFor(x => x.MaterialClass).FilterChoice(DiseaseChoices.PriceMaterialClasses);
    }
}

internal sealed class GetPriceBankListQueryHandler(IPriceBankQueryService prices)
    : IRequestHandler<GetPriceBankListQuery, Result<PagedList<PriceBankItemDto>>>
{
    public async Task<Result<PagedList<PriceBankItemDto>>> Handle(GetPriceBankListQuery query, CancellationToken ct)
        => Result.Success(await prices.SearchAsync(
            new PriceBankSearchCriteria(
                query.Page, query.PageSize, query.SortBy ?? PriceBankRules.DefaultSortBy, query.SortDescending, query.SearchText, query.IsActive, query.MaterialGroup, query.MaterialClass),
            ct));
}

internal sealed class GetPriceBankItemByIdQueryHandler(IPriceBankQueryService prices)
    : IRequestHandler<GetPriceBankItemByIdQuery, Result<PriceBankItemDto>>
{
    public async Task<Result<PriceBankItemDto>> Handle(GetPriceBankItemByIdQuery query, CancellationToken ct)
    {
        var item = await prices.FindByIdAsync(query.Id, ct);
        return item is null ? Result.Failure<PriceBankItemDto>(PriceBankErrors.NotFound) : Result.Success(item);
    }
}

// GET /api/v1/nong-nghiep/price-bank/export — card §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportPriceBankCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    bool? IsActive = null,
    string? MaterialGroup = null,
    string? MaterialClass = null,
    IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;

// Bảng cột xuất — đúng các cột của lưới (NHG-AC-04.6), theo thứ tự lưới; tiếng Việt. Đơn giá ghi số nguyên không dấu phân cách.
internal static class PriceBankExport
{
    public static readonly ExportDefinition<PriceBankItemDto> Definition = new(
        "ngan-hang-gia",
        "nong-nghiep.price-bank.export",
        "nong-nghiep.price-bank",
        new ExportColumn<PriceBankItemDto>("code", "Mã nguyên vật liệu", p => p.MaterialCode),
        new ExportColumn<PriceBankItemDto>("name", "Tên nguyên vật liệu", p => p.MaterialName),
        new ExportColumn<PriceBankItemDto>("materialGroup", "Nhóm nguyên vật liệu", p => ViExportText.PriceGroup(p.MaterialGroup)),
        new ExportColumn<PriceBankItemDto>("materialClass", "Phân loại nguyên vật liệu", p => ViExportText.PriceClass(p.MaterialClass)),
        new ExportColumn<PriceBankItemDto>("unit", "Đơn vị tính", p => p.Unit is null ? string.Empty : ViExportText.Unit(p.Unit)),
        new ExportColumn<PriceBankItemDto>("unitPrice", "Đơn giá (VND)", p => p.UnitPrice.ToString("0", CultureInfo.InvariantCulture)),
        new ExportColumn<PriceBankItemDto>("isActive", "Trạng thái", p => ViExportText.Status(p.IsActive)));
}

internal sealed class ExportPriceBankCommandValidator : AbstractValidator<ExportPriceBankCommand>
{
    public ExportPriceBankCommandValidator()
    {
        RuleFor(x => x.Format).ExportFormat();
        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || PriceBankRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);
        RuleFor(x => x.SearchText).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
        RuleFor(x => x.MaterialGroup).FilterChoice(DiseaseChoices.PriceMaterialGroups);
        RuleFor(x => x.MaterialClass).FilterChoice(DiseaseChoices.PriceMaterialClasses);
        RuleFor(x => x.Columns).ExportColumns(PriceBankExport.Definition.ColumnKeys);
    }
}

internal sealed class ExportPriceBankCommandHandler(IPriceBankQueryService prices, ExportExecutor executor)
    : IRequestHandler<ExportPriceBankCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportPriceBankCommand command, CancellationToken ct)
    {
        // Xuất là xuất cả tập: Page/PageSize không đọc ở đường này.
        var criteria = new PriceBankSearchCriteria(
            1, 1, command.SortBy ?? PriceBankRules.DefaultSortBy, command.SortDescending, command.SearchText, command.IsActive, command.MaterialGroup, command.MaterialClass);

        return await executor.ExecuteAsync(
            PriceBankExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            [
                new("sortBy", criteria.SortBy),
                new("sortDescending", criteria.SortDescending),
                new("searchText", criteria.SearchText),
                new("isActive", criteria.IsActive),
                new("materialGroup", criteria.MaterialGroup),
                new("materialClass", criteria.MaterialClass),
            ],
            token => prices.CountAsync(criteria, token),
            (maxRows, token) => prices.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
