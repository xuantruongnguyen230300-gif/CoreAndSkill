using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Bộ tham số danh sách CHUNG của mọi danh mục — theo bảng ở docs/contracts/README.md §8 cộng hai bộ lọc của CH-BR-09 (`source`, `isActive`).
// Query record của từng danh mục cài interface này và có thể thêm bộ lọc riêng; không ai viết lại validator phân trang.
public interface ICatalogListQuery
{
    int Page { get; }

    int PageSize { get; }

    string? SortBy { get; }

    bool SortDescending { get; }

    string? SearchText { get; }

    string? Source { get; }

    bool? IsActive { get; }
}

// Tiêu chí đã qua kiểm — repository/dịch vụ truy vấn của danh mục nhận cái này (docs/quy-uoc/be-performance.md §2.2: criteria object).
// SearchText khớp một phần Mã hoặc Tên, không phân biệt hoa thường và dấu (CH-BR-09).
public sealed record CatalogSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    string? Source,
    bool? IsActive)
{
    public static CatalogSearchCriteria From(ICatalogListQuery query)
        => new(
            query.Page,
            query.PageSize,
            query.SortBy ?? CatalogRules.DefaultSortBy,
            query.SortDescending,
            query.SearchText,
            query.Source,
            query.IsActive);
}

// Validator cơ sở — mỗi danh mục khai MỘT lớp rỗng kế thừa (`internal sealed class GetXListQueryValidator : CatalogListQueryValidator<GetXListQuery>`),
// để cổng A11 (mọi AbstractValidator được đăng ký) thấy một kiểu cụ thể. `extraSortBy` là cột sắp xếp riêng của danh mục.
public abstract class CatalogListQueryValidator<TQuery> : AbstractValidator<TQuery>
    where TQuery : ICatalogListQuery
{
    protected CatalogListQueryValidator(IReadOnlyCollection<string>? extraSortBy = null)
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);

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
    }
}
