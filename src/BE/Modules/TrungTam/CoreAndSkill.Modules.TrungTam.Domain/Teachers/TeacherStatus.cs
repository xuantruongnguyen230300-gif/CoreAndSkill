namespace CoreAndSkill.Modules.TrungTam.Domain.Teachers;

// Hai trạng thái của giáo viên — GV-BR-02 (spec/trung-tam-day-them/giao-vien/business-rules.md). Mã trên dây và trong cột `status`
// là chuỗi ở TeacherStatusCodes; enum chỉ sống trong code.
public enum TeacherStatus
{
    Active,
    Inactive,
}

// Nguồn DUY NHẤT của ánh xạ enum ↔ mã chuỗi. Mã khớp ràng buộc ck_teacher_status của bảng trung_tam.teacher.
public static class TeacherStatusCodes
{
    public const string Active = "active";
    public const string Inactive = "inactive";

    public static IReadOnlyList<string> All { get; } = [Active, Inactive];

    public static string ToCode(TeacherStatus status) => status switch
    {
        TeacherStatus.Active => Active,
        TeacherStatus.Inactive => Inactive,
    };

    public static bool TryParse(string? code, out TeacherStatus status)
    {
        switch (code)
        {
            case Active: status = TeacherStatus.Active; return true;
            case Inactive: status = TeacherStatus.Inactive; return true;
            default: status = default; return false;
        }
    }
}
