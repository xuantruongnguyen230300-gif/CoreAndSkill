namespace CoreAndSkill.Modules.TrungTam.Domain.Attendances;

// Ba trạng thái điểm danh của một học sinh ở một buổi — DD-BR-01 (spec/trung-tam-day-them/diem-danh/business-rules.md). Mã trên dây và
// trong cột `status` là chuỗi ở AttendanceStatusCodes; enum chỉ sống trong code. Vắng chỉ ghi nhận: không trừ tiền, không học bù.
public enum AttendanceStatus
{
    Present,
    Excused,
    Unexcused,
}

// Nguồn DUY NHẤT của ánh xạ enum ↔ mã chuỗi. Mã khớp ràng buộc ck_attendance_status của bảng trung_tam.attendance.
public static class AttendanceStatusCodes
{
    public const string Present = "present";
    public const string Excused = "excused";
    public const string Unexcused = "unexcused";

    public static IReadOnlyList<string> All { get; } = [Present, Excused, Unexcused];

    public static string ToCode(AttendanceStatus status) => status switch
    {
        AttendanceStatus.Present => Present,
        AttendanceStatus.Excused => Excused,
        AttendanceStatus.Unexcused => Unexcused,
    };

    public static bool TryParse(string? code, out AttendanceStatus status)
    {
        switch (code)
        {
            case Present: status = AttendanceStatus.Present; return true;
            case Excused: status = AttendanceStatus.Excused; return true;
            case Unexcused: status = AttendanceStatus.Unexcused; return true;
            default: status = default; return false;
        }
    }
}
