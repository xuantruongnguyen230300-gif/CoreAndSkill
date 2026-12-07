using System.Globalization;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Users;

// docs/contracts/exports.md §1, docs/wiki-core/be/15-import-export.md §5, luồng N3.
//
// Phần xuất DÙNG CHUNG — đếm trước, trần, NO_SELECTED_ROWS, dòng nhật ký, dựng ExportFile — nằm ở ExportExecutor (ADR-0158 quyết định 17).
// Handler này chỉ khai thứ của riêng người dùng:
//   1. Bảng cột xuất (Definition) — khoá trên dây → tiêu đề + cách lấy giá trị, chính là allowlist `columns`.
//   2. CÙNG chỗ dựng truy vấn với màn danh sách (IUserQueryService.SearchAsync / CountAsync / StreamAsync đều đi qua MỘT bộ lọc) — nếu không,
//      tệp xuất sẽ không khớp thứ người dùng đang nhìn.
//   3. Bộ lọc nhìn thấy được trong dòng nhật ký.
//
// Quyền xuất `core.user.export` là quyền RIÊNG (không mặc định đi kèm quyền xem) — khai ở controller.
internal sealed class ExportUsersCommandHandler(
    IUserQueryService users,
    IRoleQueryService roles,
    ExportExecutor executor)
    : IRequestHandler<ExportUsersCommand, Result<ExportFile>>
{
    // Tiêu đề cột là KHOÁ kỹ thuật ổn định, không phải câu hiển thị (BE không ghép câu). Tệp xuất dùng ngôn ngữ nào — của người xuất hay của
    // đơn vị — chưa file tài liệu nào chốt (luồng N3 §6).
    //
    // Thứ tự khai ở đây không quyết định thứ tự tệp — thứ tự tệp là thứ tự `columns` gửi lên, hoặc thứ tự khai ở đây khi vắng `columns`.
    // Bảng này cũng là allowlist `columns` của validator (ExportUsersCommandValidator) — một danh sách duy nhất.
    internal static readonly ExportDefinition<UserListItemDto> Definition = new(
        "users",
        AuditActions.UserExport,
        "core.user",
        new ExportColumn<UserListItemDto>("userName", "UserName", u => u.UserName),
        new ExportColumn<UserListItemDto>("fullName", "FullName", u => u.FullName),
        new ExportColumn<UserListItemDto>("email", "Email", u => u.Email),
        new ExportColumn<UserListItemDto>("roles", "Roles", u => string.Join("; ", u.Roles.Select(r => r.Name))),
        new ExportColumn<UserListItemDto>("status", "Status", u => u.IsLocked ? "locked" : "active"),
        new ExportColumn<UserListItemDto>("createdAt", "CreatedAt", u => u.CreatedAt?.ToString("O", CultureInfo.InvariantCulture)));

    public async Task<Result<ExportFile>> Handle(ExportUsersCommand command, CancellationToken ct)
    {
        // roleId không tồn tại là LỖI, không phải "tệp rỗng" — cùng luật với danh sách.
        if (command.RoleId is { } roleId && !await roles.ExistsAsync(roleId, ct))
            return Result.Failure<ExportFile>(UserErrors.RoleNotFound.WithParams(("RoleId", roleId)));

        // Xuất theo dòng đã chọn (ADR-0154 quyết định 10) — validator đã bảo đảm không đi cùng tham số lọc nào.
        var selectedIds = command.Ids is { Count: > 0 } ids ? ids : null;

        var criteria = new UserSearchCriteria(
            Page: 1,
            PageSize: 1,
            command.SortBy ?? "userName",
            command.SortDescending,
            command.SearchText,
            command.RoleId,
            command.Status,
            selectedIds);

        // Chỉ ghi thứ ĐÃ CHỌN: bộ lọc — hay danh sách id đã gửi, ở chỗ của bộ lọc — và sắp xếp. Các cột đã ghi vào tệp (ADR-0135 quyết định 4)
        // và số dòng do khung thêm; không nguyên đối tượng đầu vào, không dữ liệu của người dùng bị xuất (luật S13).
        KeyValuePair<string, object?>[] auditFilter = selectedIds is null
            ?
            [
                new("sortBy", criteria.SortBy),
                new("sortDescending", criteria.SortDescending),
                new("searchText", criteria.SearchText),
                new("roleId", criteria.RoleId),
                new("status", criteria.Status),
            ]
            :
            [
                new("sortBy", criteria.SortBy),
                new("sortDescending", criteria.SortDescending),
                new("ids", selectedIds),
            ];

        return await executor.ExecuteAsync(
            Definition,
            new ExportRequest(command.Format, command.Columns, BySelection: selectedIds is not null),
            auditFilter,
            token => users.CountAsync(criteria, token),
            (maxRows, token) => users.StreamAsync(criteria, maxRows, token),
            ct);
    }
}
