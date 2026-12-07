namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

// Phía đọc — chiếu thẳng vào DTO, không qua entity (docs/quy-uoc/be-cqrs-handler.md §11.2).
public interface IAttendanceQueryService
{
    // Bảng điểm danh của (lớp, ngày); null = không có lớp đó trong trung tâm này.
    Task<AttendanceSheetDto?> GetSheetAsync(Guid classId, DateOnly date, CancellationToken ct);

    // Mọi lớp chưa xoá, theo tên (collation core.vi_vn) rồi id.
    Task<IReadOnlyList<AttendanceClassOptionDto>> GetClassOptionsAsync(CancellationToken ct);
}
