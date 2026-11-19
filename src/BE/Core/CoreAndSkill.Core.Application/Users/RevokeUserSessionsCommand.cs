using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.Users;

// POST /api/v1/core/users/{id}/revoke-sessions — docs/contracts/users.md §14. Không body, không version: thao tác không phụ thuộc
// nội dung bản ghi (docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md
// quyết định 3).
public sealed record RevokeUserSessionsCommand(Guid UserId) : ICommand;
