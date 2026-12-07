using CoreAndSkill.Modules.TrungTam.Application.Classes;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

// Một học sinh trong bảng điểm danh của một (lớp, ngày). Status: "present" | "excused" | "unexcused" | null (chưa có dòng điểm danh đã
// lưu — buổi mới, hoặc ghi danh thêm sau khi buổi được lưu; FE chọn sẵn "Có mặt"). Note: ghi chú của dòng đã lưu.
public sealed record AttendanceRowDto(
    Guid EnrollmentId,
    Guid StudentId,
    string StudentName,
    DateOnly? BirthDate,
    string? Status,
    string? Note);

// Số đếm theo trạng thái ĐÃ LƯU trên cả danh sách (kể cả trang khác). Unmarked = số học sinh chưa có dòng đã lưu.
public sealed record AttendanceSummaryDto(int Total, int Present, int Excused, int Unexcused, int Unmarked);

// Bảng điểm danh của một (lớp, ngày) — danh sách học sinh có ghi danh hiệu lực vào ngày đó (DD-BR-02), kèm điểm danh đã lưu nếu buổi đã có.
// SessionId, Version, Note là null khi buổi chưa lưu. Rows không phân trang, sắp theo họ tên (collation core.vi_vn).
// Version là token đồng thời của buổi, opaque với client (docs/wiki-core/be/06-concurrency-control.md §6.3).
public sealed record AttendanceSheetDto(
    Guid ClassId,
    string ClassName,
    DateOnly SessionDate,
    Guid? SessionId,
    string? Version,
    string? Note,
    IReadOnlyList<AttendanceRowDto> Rows,
    AttendanceSummaryDto Summary);

// Một lựa chọn của ô chọn Lớp ở màn Điểm danh. SubjectName là mô tả của option; Schedules để gợi ý ngày (DD-BR-03) — cùng shape với ClassDto.
public sealed record AttendanceClassOptionDto(
    Guid Id,
    string Name,
    string SubjectName,
    DateOnly StartDate,
    DateOnly? EndDate,
    IReadOnlyList<ClassScheduleDto> Schedules);
