using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.Users;

// DELETE /api/v1/core/users/{id} — docs/contracts/users.md §10. Xoá MỀM. Không thân, không version: luật 6 đọc trạng thái hiện
// tại của đích (ADR-0154 quyết định 2).
public sealed record DeleteUserCommand(Guid UserId) : ICommand;
