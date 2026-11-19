using System.Text.Json;
using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.ListViews;

// PUT /api/v1/core/list-views/{listKey} — docs/contracts/list-views.md §2. Thay CẢ tài liệu của chính người gọi; không có
// tham số người dùng (luật S32). Document null ⇔ thân thiếu `document` hoặc gửi JSON null — validator báo REQUIRED.
public sealed record SaveUserListViewCommand(string ListKey, JsonElement? Document) : ICommand<UserListViewDto>;
