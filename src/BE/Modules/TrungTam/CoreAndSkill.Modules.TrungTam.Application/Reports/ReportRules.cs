namespace CoreAndSkill.Modules.TrungTam.Application.Reports;

// Hằng số và phép suy ra của trang chủ doanh thu — spec/trung-tam-day-them/trang-chu/business-rules.md. Chỉ đọc (TC-BR-01), không có bảng riêng.
public static class ReportRules
{
    // Q-60: cửa sổ 12 tháng kết thúc ở tháng đang chọn.
    public const int MonthsInWindow = 12;

    // Q-62: tối đa 10 lớp.
    public const int TopClassesLimit = 10;

    // Số chữ số thập phân của tỉ lệ đi học trên dây (tỉ lệ 0..1).
    public const int RateDecimals = 4;

    // Tháng nhỏ nhất mà cửa sổ 12 tháng còn nằm trong miền của DateOnly (0001-12-01 lùi 11 tháng = 0001-01-01).
    public static readonly DateOnly MinMonth = new(1, MonthsInWindow, 1);

    // BC-BR-05: chia cho 0 (chưa có lượt điểm danh nào) là "chưa có dữ liệu" — null, không phải 0.
    public static decimal? AttendanceRateOf(int present, int total)
        => total == 0 ? null : Math.Round((decimal)present / total, RateDecimals, MidpointRounding.AwayFromZero);
}
