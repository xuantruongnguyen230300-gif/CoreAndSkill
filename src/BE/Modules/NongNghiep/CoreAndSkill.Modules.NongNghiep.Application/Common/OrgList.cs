using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Bộ tham số danh sách CHUNG của bốn tài nguyên tổ chức sản xuất (nhóm sản xuất, ban quản lý, nông hộ, vườn) — khuôn CatalogList bỏ `source` (không phải danh mục),
// allowlist `sortBy` do từng tài nguyên khai. Theo bảng ở docs/contracts/README.md §8.
public interface IOrgListQuery
{
    int Page { get; }

    int PageSize { get; }

    string? SortBy { get; }

    bool SortDescending { get; }

    string? SearchText { get; }
}

public abstract class OrgListQueryValidator<TQuery> : AbstractValidator<TQuery>
    where TQuery : IOrgListQuery
{
    protected OrgListQueryValidator(IReadOnlyCollection<string> sortByAllowlist)
    {
        RuleFor(x => x.Page).GreaterThanOrEqualTo(1).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.PageSize).InclusiveBetween(1, CatalogRules.PageSizeMax).WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SortBy)
            .Must(sortBy => sortBy is null || sortByAllowlist.Contains(sortBy))
            .WithErrorCode(CommonErrors.Format.Code);

        RuleFor(x => x.SearchText)
            .MaximumLength(CatalogRules.SearchTextMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);
    }
}

// Lỗi chung của phạm vi nông hộ cho lệnh GHI (ADR-0179 quyết định 5). Tài khoản liên kết nông hộ chỉ ĐỌC nhóm sản xuất, ban quản lý (NSX-AC-05.2), và không tự thêm, xoá,
// loại bỏ khỏi nhóm nông hộ (NH-AC-05.13) — kể cả khi vai trò có quyền thao tác đó: phạm vi theo liên kết, không theo vai trò (LTK-AC-03.2).
public static class ScopeErrors
{
    public static readonly Error LinkedAccountReadOnly = new(
        "NONGNGHIEP.SCOPE.LINKED_ACCOUNT_READ_ONLY", "Tài khoản nông hộ không có thao tác này.", ErrorType.Forbidden);
}
