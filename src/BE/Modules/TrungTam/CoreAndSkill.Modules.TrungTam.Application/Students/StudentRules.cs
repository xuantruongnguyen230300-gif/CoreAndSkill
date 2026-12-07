namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// Độ dài tối đa của cột chữ — khớp spec/trung-tam-day-them/hoc-sinh/business-rules.md §5 và cấu hình EF (Q-24: khởi điểm).
public static class StudentRules
{
    public const int FullNameMaxLength = 200;
    public const int SchoolClassMaxLength = 50;
    public const int ParentNameMaxLength = 200;
    public const int ParentPhoneMaxLength = 20;
    public const int NoteMaxLength = 1000;
    public const int SearchTextMaxLength = 200;

    // Múi giờ của trung tâm dùng để tính "hôm nay" cho luật ngày sinh (HS-BR-02): trung tâm ở Việt Nam, +07:00 không đổi
    // giờ theo mùa. Core chưa có cấu hình múi giờ theo đơn vị.
    public static readonly TimeSpan CenterUtcOffset = TimeSpan.FromHours(7);

    public static readonly IReadOnlyList<string> SortByAllowlist = ["fullName", "birthDate"];
    public const string DefaultSortBy = "fullName";
}
