namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// Độ dài tối đa của cột chữ — khớp spec/trung-tam-day-them/mon-hoc/business-rules.md §5 và cấu hình EF (Q-24: khởi điểm).
public static class SubjectRules
{
    public const int NameMaxLength = 100;
    public const int SearchTextMaxLength = 100;

    public static readonly IReadOnlyList<string> SortByAllowlist = ["name"];
    public const string DefaultSortBy = "name";
}
