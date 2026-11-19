namespace CoreAndSkill.Core.Application.Audit;

// Allowlist và trần của danh sách nhật ký — docs/contracts/audit-logs.md §1, luật B40.
internal static class AuditLogsListAllowlists
{
    // Chỉ một khoá sắp xếp: occurredAt (docs/adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md quyết định 1).
    public static readonly string[] SortBy = ["occurredAt"];

    // Trần khoảng thời gian — giữ phép lọc và phép đếm trong một đoạn có hạn của chỉ mục (tenant_id, occurred_at DESC). Nới hay bỏ
    // trần là đổi MỘT hằng này; thêm một tham số bắt buộc về sau mới là đổi phá hợp đồng (ADR-0161 quyết định 6).
    public const int MaxRangeDays = 366;

    public const int ActorMaxLength = 100;

    public const int ActionCodeMaxLength = 100;
}
