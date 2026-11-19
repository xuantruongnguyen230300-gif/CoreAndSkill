using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Application.ListViews;

// Catalog lỗi — docs/contracts/list-views.md §2. CORE.CONCURRENCY.CONFLICT và các mã CORE.VALIDATION.* dùng lại từ CommonErrors.
public static class ListViewErrors
{
    // messageParams mang khoá MaxLists — card §2. Chỉ ra khi khoá là khoá MỚI; ghi đè khoá đã có không bao giờ ra mã này.
    public static readonly Error LimitReached = new(
        "CORE.LIST_VIEW.LIMIT_REACHED", "Mỗi người dùng lưu tối đa {MaxLists} danh sách.", ErrorType.BusinessRule);
}
