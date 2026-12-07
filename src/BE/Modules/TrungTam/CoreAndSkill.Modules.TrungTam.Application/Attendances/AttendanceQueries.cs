using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

// GET /api/v1/trung-tam/attendance?classId=&sessionDate= — bảng điểm danh của (lớp, ngày): buổi đã có chưa và danh sách học sinh hiệu lực
// ngày đó (DD-BR-02). Hai tham số đều bắt buộc; ngày tương lai bị từ chối như lúc lưu (DD-BR-03).
public sealed record GetAttendanceSheetQuery(Guid? ClassId = null, DateOnly? SessionDate = null) : IQuery<AttendanceSheetDto>;

// GET /api/v1/trung-tam/attendance/class-options — nguồn ô chọn Lớp của màn Điểm danh (searchMode local): mọi lớp chưa xoá của trung tâm,
// theo tên. Đòi quyền Xem điểm danh, KHÔNG đòi quyền Xem lớp học.
public sealed record GetAttendanceClassOptionsQuery : IQuery<IReadOnlyList<AttendanceClassOptionDto>>;
