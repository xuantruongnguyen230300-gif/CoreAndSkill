using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.ListViews;

// GET /api/v1/core/list-views/{listKey} — docs/contracts/list-views.md §1. Luôn là tài liệu của chính người gọi: query KHÔNG có
// tham số người dùng (luật S32).
public sealed record GetUserListViewQuery(string ListKey) : IQuery<UserListViewDto>;
