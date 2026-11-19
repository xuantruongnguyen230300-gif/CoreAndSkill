using System.Text.Json;

namespace CoreAndSkill.Core.Application.ListViews;

// docs/contracts/list-views.md §1, §2 Response 200. Document là JSON nguyên vẹn — BE không đọc bên trong (ADR-0134 quyết định 3);
// null khi người gọi chưa lưu gì cho danh sách này.
public sealed record UserListViewDto(string ListKey, JsonElement? Document);
