using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Export;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// Cùng allowlist, cùng bộ rule lọc với GetStudentsListQueryValidator cộng `format`, `columns` của khung xuất chung. Không có Page / PageSize.
internal sealed class ExportStudentsCommandValidator : AbstractValidator<ExportStudentsCommand>
{
    public ExportStudentsCommandValidator()
    {
        RuleFor(x => x.Format).ExportFormat();

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || StudentRules.SortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(StudentRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Status)
            .Must(status => StudentStatusFilter.TryParse(status, out _))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.Columns).ExportColumns(StudentExport.Definition.ColumnKeys);
    }
}
