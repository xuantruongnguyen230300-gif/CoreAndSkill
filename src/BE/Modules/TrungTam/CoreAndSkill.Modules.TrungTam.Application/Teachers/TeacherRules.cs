namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// Độ dài tối đa của cột chữ — khớp spec/trung-tam-day-them/giao-vien/business-rules.md §5 và cấu hình EF (Q-24: khởi điểm).
public static class TeacherRules
{
    public const int FullNameMaxLength = 200;
    public const int PhoneMaxLength = 20;
    public const int NoteMaxLength = 1000;
    public const int SearchTextMaxLength = 200;

    // Trần số môn dạy gửi trong một lượt — cùng cỡ trần vai trò của một tài khoản; danh mục môn của một trung tâm nhỏ hơn nhiều.
    public const int MaxSubjectIds = 50;

    // Số tên lớp tối đa nằm trong messageParams.ClassNames của TeacherErrors.InUse.
    public const int MaxClassNamesInUseMessage = 5;

    public static readonly IReadOnlyList<string> SortByAllowlist = ["fullName"];
    public const string DefaultSortBy = "fullName";
}
