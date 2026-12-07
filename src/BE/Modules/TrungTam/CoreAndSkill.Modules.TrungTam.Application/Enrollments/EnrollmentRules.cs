using System.Globalization;
using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

// Độ dài, allowlist và luật khoảng ngày của ghi danh — khớp spec/trung-tam-day-them/ghi-danh/business-rules.md §5 và cấu hình EF.
public static class EnrollmentRules
{
    public const int NoteMaxLength = 500;
    public const int SearchTextMaxLength = 200;

    // Ô chọn học sinh: không phân trang, trả tối đa Limit dòng.
    public const int StudentOptionsDefaultLimit = 20;
    public const int StudentOptionsMaxLimit = 50;

    public static readonly IReadOnlyList<string> SortByAllowlist = ["studentName", "className", "startDate"];
    public const string DefaultSortBy = "startDate";

    public const string StatusOpen = "open";
    public const string StatusClosed = "closed";

    private const string IsoDate = "yyyy-MM-dd";

    public static string StatusOf(DateOnly? endDate) => endDate is null ? StatusOpen : StatusClosed;

    // GD-BR-02: kiểm khoảng [start, end] (end trống = mở) của một ghi danh với các ghi danh KHÁC của cùng học sinh ở cùng lớp.
    //  - Ghi danh MỚI (reportDuplicateOpen = true), cả hai cùng mở: trùng (GD-TB-01);
    //  - còn lại: chồng khoảng ngày (GD-TB-04). Chốt 21/11/2026: khoảng ngày tính CẢ hai đầu, nên ngày vào phải SAU HẲN ngày ra của lần
    //    trước (bằng nhau là chồng) — để một học sinh không ra hai dòng trong cùng một buổi điểm danh. Đối xứng: ngày ra của khoảng đứng
    //    trước phải TRƯỚC HẲN ngày vào của lần sau.
    // SỬA ghi danh (reportDuplicateOpen = false): mở lại khi đã có ghi danh mở khác là GD-AC-01.19 — spec báo GD-TB-04, không phải GD-TB-01.
    // Lỗi chồng mang messageParams OtherStartDate, OtherEndDate (yyyy-MM-dd; OtherEndDate rỗng khi ghi danh kia đang mở) của ghi danh kia
    // để FE dựng GD-TB-04. Chồng nhiều ghi danh thì nêu ghi danh có ngày vào sớm nhất.
    // null = hợp lệ.
    internal static Error? CheckPlacement(IReadOnlyList<EnrollmentSpan> others, DateOnly start, DateOnly? end, bool reportDuplicateOpen)
    {
        if (reportDuplicateOpen && end is null && others.Any(o => o.EndDate is null))
            return EnrollmentErrors.DuplicateOpen;

        var newEnd = end ?? DateOnly.MaxValue;
        EnrollmentSpan? firstOverlap = null;
        foreach (var other in others)
        {
            var otherEnd = other.EndDate ?? DateOnly.MaxValue;
            if (start <= otherEnd && other.StartDate <= newEnd
                && (firstOverlap is null || other.StartDate < firstOverlap.StartDate))
                firstOverlap = other;
        }

        return firstOverlap is null
            ? null
            : EnrollmentErrors.StartDateOverlap.WithParams(
                ("OtherStartDate", firstOverlap.StartDate.ToString(IsoDate, CultureInfo.InvariantCulture)),
                ("OtherEndDate", firstOverlap.EndDate?.ToString(IsoDate, CultureInfo.InvariantCulture)));
    }
}
