using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Export;

namespace CoreAndSkill.Core.Application.Users;

// GET /api/v1/core/users/export — khuôn ở docs/contracts/exports.md §1. Nhận CÙNG tập tham số lọc và
// sắp xếp với GetUsersListQuery, trừ Page/PageSize (xuất là xuất cả tập), thêm Format.
//
// Là ICommand (không phải IQuery) có chủ đích: xuất GHI một dòng nhật ký kiểm toán, nên phải nằm trong
// giao dịch của TransactionBehavior. Việc ĐỌC và GHI TỆP diễn ra sau, ở hàm ExportFile.WriteToAsync.
//
// Columns: khoá cột sẽ ghi vào tệp, đúng thứ tự gửi (lặp khoá trên query: columns=userName&columns=email) —
// ADR-0135, luật B37. Null hay rỗng = đủ cột theo thứ tự mặc định. Allowlist: ExportUsersCommandHandler.Definition.ColumnKeys.
//
// Ids: xuất ĐÚNG các tài khoản đã chọn (lặp khoá: ids=…&ids=…) — ADR-0154 quyết định 10, docs/contracts/exports.md §1. Null
// hay rỗng = xuất theo bộ lọc. Có Ids thì KHÔNG nhận SearchText, RoleId, Status (validator); SortBy, SortDescending, Columns,
// Format vẫn áp. Id không khớp tài khoản đọc được thì bị bỏ qua; không id nào khớp ⇒ CORE.EXPORT.NO_SELECTED_ROWS.
public sealed record ExportUsersCommand(
    string Format = ExportFormats.Csv,
    string? SortBy = null,
    bool SortDescending = false,
    string? SearchText = null,
    Guid? RoleId = null,
    string? Status = null,
    IReadOnlyList<string>? Columns = null,
    IReadOnlyList<Guid>? Ids = null) : ICommand<ExportFile>;
