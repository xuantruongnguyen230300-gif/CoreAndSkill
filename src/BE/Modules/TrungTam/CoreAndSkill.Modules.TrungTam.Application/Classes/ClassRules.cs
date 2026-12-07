using System.Globalization;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Độ dài tối đa của cột chữ — khớp spec/trung-tam-day-them/lop-hoc/business-rules.md §5 và cấu hình EF (Q-24: khởi điểm).
public static class ClassRules
{
    public const int NameMaxLength = 200;
    public const int NoteMaxLength = 1000;
    public const int SearchTextMaxLength = 200;

    // Trần số dòng lịch gửi trong một lượt — bảy thứ nhân vài ca mỗi ngày; không có nghiệp vụ nào cần hơn.
    public const int MaxSchedules = 50;

    public static readonly IReadOnlyList<string> SortByAllowlist = ["name", "startDate"];
    public const string DefaultSortBy = "name";

    // Giờ trên dây luôn dạng 24 giờ hai chữ số, không giây: "18:00". Một khuôn cho cả request lẫn response.
    private const string TimeFormat = "HH:mm";

    public static bool TryParseTime(string? value, out TimeOnly time)
        => TimeOnly.TryParseExact(value, TimeFormat, CultureInfo.InvariantCulture, DateTimeStyles.None, out time);

    public static string FormatTime(TimeOnly time) => time.ToString(TimeFormat, CultureInfo.InvariantCulture);
}
