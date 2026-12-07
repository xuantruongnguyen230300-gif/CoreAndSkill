using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Households;

// GET /api/v1/nong-nghiep/households — docs/contracts/du-an/households.md §1. Tài khoản liên kết nông hộ chỉ thấy hộ của mình qua bộ lọc `HouseholdScope`.
public sealed record GetHouseholdsListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    Guid? ProductionGroupId = null,
    bool? IsActive = null) : IOrgListQuery, IQuery<PagedList<HouseholdDto>>;

public sealed record GetHouseholdByIdQuery(Guid Id) : IQuery<HouseholdDto>;

// GET /api/v1/nong-nghiep/households/account-candidates — §3 (ADR-0179 quyết định 1.4).
public sealed record GetHouseholdAccountCandidatesQuery(string? Search = null, Guid? ExcludeHouseholdId = null) : IQuery<IReadOnlyList<HouseholdAccountDto>>;

internal sealed class GetHouseholdsListQueryValidator : OrgListQueryValidator<GetHouseholdsListQuery>
{
    public GetHouseholdsListQueryValidator()
        : base(HouseholdRules.SortByAllowlist)
    {
    }
}

internal sealed class GetHouseholdAccountCandidatesQueryValidator : AbstractValidator<GetHouseholdAccountCandidatesQuery>
{
    public GetHouseholdAccountCandidatesQueryValidator()
    {
        RuleFor(x => x.Search).MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

internal sealed class GetHouseholdsListQueryHandler(IHouseholdQueryService households)
    : IRequestHandler<GetHouseholdsListQuery, Result<PagedList<HouseholdDto>>>
{
    public async Task<Result<PagedList<HouseholdDto>>> Handle(GetHouseholdsListQuery query, CancellationToken ct)
        => Result.Success(await households.SearchAsync(HouseholdCriteria.From(query), ct));
}

internal sealed class GetHouseholdByIdQueryHandler(IHouseholdQueryService households)
    : IRequestHandler<GetHouseholdByIdQuery, Result<HouseholdDto>>
{
    public async Task<Result<HouseholdDto>> Handle(GetHouseholdByIdQuery query, CancellationToken ct)
    {
        var household = await households.FindByIdAsync(query.Id, ct);
        return household is null ? Result.Failure<HouseholdDto>(HouseholdErrors.NotFound) : Result.Success(household);
    }
}

internal sealed class GetHouseholdAccountCandidatesQueryHandler(IHouseholdQueryService households, IHouseholdScope scope)
    : IRequestHandler<GetHouseholdAccountCandidatesQuery, Result<IReadOnlyList<HouseholdAccountDto>>>
{
    public async Task<Result<IReadOnlyList<HouseholdAccountDto>>> Handle(GetHouseholdAccountCandidatesQuery query, CancellationToken ct)
    {
        // Tài khoản liên kết nông hộ không liên kết tài khoản cho ai (ô Tài khoản bị bỏ qua khi tự sửa hồ sơ) — danh sách người dùng của đơn vị là thứ họ không cần thấy,
        // kể cả khi vai trò có `update`: trả rỗng, không lộ tên đăng nhập, họ tên của người khác.
        if (scope.IsRestricted)
            return Result.Success<IReadOnlyList<HouseholdAccountDto>>([]);

        return Result.Success(await households.SearchAccountCandidatesAsync(query.Search, query.ExcludeHouseholdId, ct));
    }
}

// Dựng tiêu chí từ query danh sách và từ lệnh xuất — MỘT chỗ, nên tệp xuất khớp thứ người dùng đang nhìn (docs/contracts/exports.md §1).
internal static class HouseholdCriteria
{
    public static HouseholdSearchCriteria From(GetHouseholdsListQuery query)
        => new(query.Page, query.PageSize, query.SortBy ?? HouseholdRules.DefaultSortBy, query.SortDescending, query.SearchText, query.ProductionGroupId, query.IsActive);

    // Page/PageSize không đọc ở đường xuất (xuất là xuất cả tập) nên đặt 1/1.
    public static HouseholdSearchCriteria From(ExportHouseholdsCommand command)
        => new(1, 1, command.SortBy ?? HouseholdRules.DefaultSortBy, command.SortDescending, command.SearchText, command.ProductionGroupId, command.IsActive);
}

// GET /api/v1/nong-nghiep/households/export — households.md §8. Là ICommand (không phải IQuery) có chủ đích: xuất GHI một dòng nhật ký nên phải nằm trong giao dịch (ADR-0066).
public sealed record ExportHouseholdsCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    Guid? ProductionGroupId = null,
    bool? IsActive = null,
    IReadOnlyList<string>? Columns = null) : ICommand<ExportFile>;

// Bảng cột xuất của nông hộ — đúng các cột của lưới (NH-AC-01.6), tiếng Việt cả tiêu đề lẫn giá trị (ViExportText). Khoá `columns` trên dây là khoá kỹ thuật ổn định.
internal static class HouseholdExport
{
    public static readonly ExportDefinition<HouseholdDto> Definition = new(
        "nong-ho",
        "nong-nghiep.household.export",
        "nong-nghiep.household",
        new ExportColumn<HouseholdDto>("code", "Mã nông hộ", h => h.Code),
        new ExportColumn<HouseholdDto>("name", "Tên nông hộ", h => h.Name),
        new ExportColumn<HouseholdDto>("phone", "Số điện thoại", h => h.Phone, Core.Application.Tabular.TabularColumnFormat.Text),
        new ExportColumn<HouseholdDto>("productionGroupName", "Nhóm sản xuất", h => h.ProductionGroupName),
        new ExportColumn<HouseholdDto>("address", "Địa chỉ", h => ViExportText.Address(h.Address)),
        new ExportColumn<HouseholdDto>("plotCount", "Số lượng vườn", h => ViExportText.Number(h.PlotCount)),
        new ExportColumn<HouseholdDto>("totalAreaHa", "Tổng diện tích (ha)", h => ViExportText.Number(h.TotalAreaHa)),
        new ExportColumn<HouseholdDto>("productionCapacity", "Năng lực sản xuất", h => ViExportText.Capacity(h.ProductionCapacity)),
        new ExportColumn<HouseholdDto>("isActive", "Trạng thái", h => ViExportText.Status(h.IsActive)));
}

internal sealed class ExportHouseholdsCommandValidator : AbstractValidator<ExportHouseholdsCommand>
{
    public ExportHouseholdsCommandValidator()
    {
        RuleFor(x => x.Format).ExportFormat();

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || HouseholdRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Columns).ExportColumns(HouseholdExport.Definition.ColumnKeys);
    }
}

// Phần xuất dùng chung (đếm, trần, nhật ký, dựng tệp) ở ExportExecutor của Core — ADR-0158 quyết định 17.
internal sealed class ExportHouseholdsCommandHandler(IHouseholdQueryService households, ExportExecutor executor)
    : IRequestHandler<ExportHouseholdsCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportHouseholdsCommand command, CancellationToken ct)
    {
        var criteria = HouseholdCriteria.From(command);

        return await executor.ExecuteAsync(
            HouseholdExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            [
                new("sortBy", criteria.SortBy),
                new("sortDescending", criteria.SortDescending),
                new("searchText", criteria.SearchText),
                new("productionGroupId", criteria.ProductionGroupId),
                new("isActive", criteria.IsActive),
            ],
            token => households.CountAsync(criteria, token),
            (maxRows, token) => households.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
