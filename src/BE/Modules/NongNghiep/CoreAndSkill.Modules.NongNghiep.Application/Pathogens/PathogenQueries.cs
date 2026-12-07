using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using FluentValidation;
using MediatR;

namespace CoreAndSkill.Modules.NongNghiep.Application.Pathogens;

// GET /api/v1/nong-nghiep/pathogens — docs/contracts/du-an/pathogens.md §2, khuôn catalog.md §1. Bộ lọc riêng: pathogenGroup (mã, so đúng chữ).
public sealed record GetPathogensListQuery(
    int Page = 1,
    int PageSize = 20,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    string? PathogenGroup = null) : ICatalogListQuery, IQuery<PagedList<PathogenDto>>;

public sealed record GetPathogenByIdQuery(Guid Id) : IQuery<PathogenDto>;

internal sealed class GetPathogensListQueryValidator : CatalogListQueryValidator<GetPathogensListQuery>
{
    public GetPathogensListQueryValidator()
        : base(PathogenRules.ExtraSortBy)
    {
        RuleFor(x => x.PathogenGroup).FilterChoice(DiseaseChoices.PathogenGroups);
    }
}

internal sealed class GetPathogensListQueryHandler(IPathogenQueryService pathogens)
    : IRequestHandler<GetPathogensListQuery, Result<PagedList<PathogenDto>>>
{
    public async Task<Result<PagedList<PathogenDto>>> Handle(GetPathogensListQuery query, CancellationToken ct)
        => Result.Success(await pathogens.SearchAsync(new PathogenSearchCriteria(CatalogSearchCriteria.From(query), query.PathogenGroup), ct));
}

internal sealed class GetPathogenByIdQueryHandler(IPathogenQueryService pathogens)
    : IRequestHandler<GetPathogenByIdQuery, Result<PathogenDto>>
{
    public async Task<Result<PathogenDto>> Handle(GetPathogenByIdQuery query, CancellationToken ct)
    {
        var pathogen = await pathogens.FindByIdAsync(query.Id, ct);
        return pathogen is null ? Result.Failure<PathogenDto>(PathogenErrors.NotFound) : Result.Success(pathogen);
    }
}

// GET /api/v1/nong-nghiep/pathogens/export — catalog.md §6. ICommand<ExportFile> vì xuất ghi dòng nhật ký (ADR-0066).
public sealed record ExportPathogensCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    string? Source = null,
    bool? IsActive = null,
    string? PathogenGroup = null,
    IReadOnlyList<string>? Columns = null) : ICatalogExportQuery, ICommand<ExportFile>;

// Bảng cột xuất của tác nhân gây hại — đúng các cột của danh sách (TNH-US-05), theo thứ tự lưới; tiếng Việt cả tiêu đề lẫn giá trị.
internal static class PathogenExport
{
    public static readonly ExportDefinition<PathogenDto> Definition = new(
        "tac-nhan-gay-hai",
        "nong-nghiep.pathogen.export",
        "nong-nghiep.pathogen",
        new ExportColumn<PathogenDto>("code", "Mã tác nhân gây bệnh", p => p.Code),
        new ExportColumn<PathogenDto>("name", "Tên tác nhân gây bệnh", p => p.Name),
        new ExportColumn<PathogenDto>("scientificName", "Tên khoa học", p => p.ScientificName),
        new ExportColumn<PathogenDto>("field", "Lĩnh vực", p => ViExportText.Field(p.Field)),
        new ExportColumn<PathogenDto>("pathogenGroup", "Nhóm tác nhân gây bệnh", p => ViExportText.PathogenGroup(p.PathogenGroup)),
        new ExportColumn<PathogenDto>("source", "Nguồn dữ liệu", p => ViExportText.Source(p.Source)),
        new ExportColumn<PathogenDto>("isActive", "Trạng thái", p => ViExportText.Status(p.IsActive)));
}

internal sealed class ExportPathogensCommandValidator : CatalogExportQueryValidator<ExportPathogensCommand>
{
    public ExportPathogensCommandValidator()
        : base(PathogenExport.Definition.ColumnKeys, PathogenRules.ExtraSortBy)
    {
        RuleFor(x => x.PathogenGroup).FilterChoice(DiseaseChoices.PathogenGroups);
    }
}

internal sealed class ExportPathogensCommandHandler(IPathogenQueryService pathogens, ExportExecutor executor)
    : IRequestHandler<ExportPathogensCommand, Result<ExportFile>>
{
    public async Task<Result<ExportFile>> Handle(ExportPathogensCommand command, CancellationToken ct)
    {
        var criteria = new PathogenSearchCriteria(CatalogExportCriteria.From(command), command.PathogenGroup);

        return await executor.ExecuteAsync(
            PathogenExport.Definition,
            new ExportRequest(command.Format, command.Columns),
            CatalogExportCriteria.AuditFilter(criteria.Base, new KeyValuePair<string, object?>("pathogenGroup", criteria.PathogenGroup)),
            token => pathogens.CountAsync(criteria, token),
            (maxRows, token) => pathogens.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
