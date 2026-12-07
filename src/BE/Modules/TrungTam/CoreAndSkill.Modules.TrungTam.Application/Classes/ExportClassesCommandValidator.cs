using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Export;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Cùng allowlist, cùng rule lọc với GetClassesListQueryValidator cộng `format`, `columns` của khung xuất chung. Không có Page / PageSize.
internal sealed class ExportClassesCommandValidator : AbstractValidator<ExportClassesCommand>
{
    public ExportClassesCommandValidator()
    {
        RuleFor(x => x.Format).ExportFormat();

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || ClassRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(ClassRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Columns).ExportColumns(ClassExport.Definition.ColumnKeys);
    }
}
