namespace CoreAndSkill.Modules.TrungTam.Domain.Students;

// Ba trạng thái của học sinh — HS-BR-01 (spec/trung-tam-day-them/hoc-sinh/business-rules.md). Mã trên dây và trong cột
// `status` là chuỗi snake_case ở StudentStatusCodes; enum chỉ sống trong code.
public enum StudentStatus
{
    Studying,
    OnHold,
    Left,
}

// Nguồn DUY NHẤT của ánh xạ enum ↔ mã chuỗi. Mã khớp ràng buộc ck_student_status của bảng trung_tam.student.
public static class StudentStatusCodes
{
    public const string Studying = "studying";
    public const string OnHold = "on_hold";
    public const string Left = "left";

    public static IReadOnlyList<string> All { get; } = [Studying, OnHold, Left];

    public static string ToCode(StudentStatus status) => status switch
    {
        StudentStatus.Studying => Studying,
        StudentStatus.OnHold => OnHold,
        StudentStatus.Left => Left,
    };

    public static bool TryParse(string? code, out StudentStatus status)
    {
        switch (code)
        {
            case Studying: status = StudentStatus.Studying; return true;
            case OnHold: status = StudentStatus.OnHold; return true;
            case Left: status = StudentStatus.Left; return true;
            default: status = default; return false;
        }
    }
}
