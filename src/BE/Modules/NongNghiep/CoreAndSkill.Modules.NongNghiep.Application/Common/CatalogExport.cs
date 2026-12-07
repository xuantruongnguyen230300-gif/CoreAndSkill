using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Export;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Phần chung của lệnh XUẤT mọi danh mục (docs/contracts/du-an/catalog.md §6): CÙNG tham số lọc và sắp xếp với danh sách, trừ Page/PageSize (xuất là xuất cả tập),
// thêm Format và Columns. Không có `ids`: màn không chọn dòng để xuất. Lệnh xuất là ICommand<ExportFile> (ghi dòng nhật ký nên phải nằm trong giao dịch — ADR-0066).
public interface ICatalogExportQuery
{
    string Format { get; }

    string? SortBy { get; }

    bool SortDescending { get; }

    string? SearchText { get; }

    string? Source { get; }

    bool? IsActive { get; }

    IReadOnlyList<string>? Columns { get; }
}

// Validator cơ sở của lệnh xuất — cùng allowlist, cùng bộ rule lọc với CatalogListQueryValidator, cộng `format`, `columns`. Mỗi danh mục khai MỘT lớp kế thừa
// rỗng để cổng A11 thấy một kiểu cụ thể.
public abstract class CatalogExportQueryValidator<TCommand> : AbstractValidator<TCommand>
    where TCommand : ICatalogExportQuery
{
    protected CatalogExportQueryValidator(IReadOnlyCollection<string> columnKeys, IReadOnlyCollection<string>? extraSortBy = null)
    {
        RuleFor(x => x.Format).ExportFormat();

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null
                || CatalogRules.SortByAllowlist.Contains(sortBy)
                || (extraSortBy is not null && extraSortBy.Contains(sortBy)))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

        RuleFor(x => x.Source)
            .Must(source => source is null || CatalogRules.SourceAllowlist.Contains(source))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.Columns).ExportColumns(columnKeys);
    }
}
