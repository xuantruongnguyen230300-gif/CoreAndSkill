using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Attendances;

// Một dòng điểm danh trong thân Điểm danh / Sửa điểm danh. Mọi ô nullable để thiếu ô vào validator (REQUIRED ở đúng ô của đúng dòng) chứ
// không vào lỗi đọc thân. Status: "present" | "excused" | "unexcused" (AttendanceStatusCodes).
public sealed record AttendanceRowInput(Guid? EnrollmentId, string? Status, string? Note);

// POST /api/v1/trung-tam/attendance — điểm danh một buổi MỚI của (lớp, ngày) (DD-US-01). Gửi đủ mọi học sinh có ghi danh hiệu lực ngày buổi.
// Buổi của (lớp, ngày) đã có thì không tạo buổi thứ hai: 409 CORE.CONCURRENCY.CONFLICT, màn tải lại (DD-AC-01.4, DD-BR-02).
public sealed record CreateAttendanceCommand(
    Guid? ClassId,
    DateOnly? SessionDate,
    string? Note,
    IReadOnlyList<AttendanceRowInput> Rows) : ICommand<CreatedIdDto>;

// PUT /api/v1/trung-tam/attendance/{id} — sửa điểm danh của buổi đã lưu (DD-AC-01.2, DD-AC-01.4). Lớp và ngày không đổi được. Version: token
// nhận từ GET gần nhất — 06-concurrency-control.md §6.3.
public sealed record UpdateAttendanceCommand(
    Guid Id,
    string? Note,
    IReadOnlyList<AttendanceRowInput> Rows,
    string? Version) : ICommand;
