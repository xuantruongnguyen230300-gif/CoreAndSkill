using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Application.Students;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

// Độ dài, trần và luật ngày của điểm danh — khớp spec/trung-tam-day-them/diem-danh/business-rules.md §5 và cấu hình EF.
public static class AttendanceRules
{
    public const int NoteMaxLength = 500;

    // Trần an toàn số dòng của một lần lưu. Nghiệp vụ không giới hạn sĩ số lớp (README §2); trần chỉ chặn thân request vô lý.
    public const int MaxRows = 1000;

    // Trần số lớp của ô chọn Lớp (không phân trang, lọc cục bộ ở FE) — lưới an toàn, không phải giới hạn nghiệp vụ.
    public const int ClassOptionsLimit = 1000;

    // "Hôm nay" theo giờ của trung tâm (DD-BR-03: không điểm danh ngày tương lai) — cùng múi giờ với luật ngày sinh.
    public static DateOnly Today(TimeProvider timeProvider)
        => DateOnly.FromDateTime(timeProvider.GetUtcNow().ToOffset(StudentRules.CenterUtcOffset).DateTime);

    // DD-BR-02: tập ghi danh gửi lên phải KHỚP ĐÚNG tập ghi danh hiệu lực vào ngày buổi — thiếu một người (ghi danh thêm sau lúc mở)
    // hay thừa một người (ghi danh đã ra lớp / không thuộc lớp) đều là danh sách học sinh đã đổi. null = khớp.
    internal static Error? CheckRoster(IReadOnlyCollection<Guid> roster, IReadOnlyCollection<Guid> submitted)
        => roster.Count == submitted.Count && roster.ToHashSet().SetEquals(submitted)
            ? null
            : AttendanceErrors.RosterChanged;
}
