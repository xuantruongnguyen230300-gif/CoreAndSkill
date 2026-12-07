using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// PUT /api/v1/trung-tam/students/{id} — thay toàn bộ hồ sơ, kể cả Status (mã chuỗi). Version: token nhận từ GET gần nhất —
// docs/wiki-core/be/06-concurrency-control.md §6.3. Thiếu hoặc lệch ⇒ 409, không ghi gì.
// CloseEnrollments, EnrollmentEndDate (HS-BR-04, HS-AC-01.7): chỉ có tác dụng khi Status là on_hold hoặc left — CloseEnrollments = true thì
// mọi ghi danh đang mở của học sinh được đặt ngày ra EnrollmentEndDate (vắng = max(hôm nay giờ +07:00, ngày vào muộn nhất của các ghi danh đang mở)), CÙNG giao dịch với việc lưu hồ sơ.
// Vắng hoặc false = giữ nguyên ghi danh.
public sealed record UpdateStudentCommand(
    Guid Id,
    string FullName,
    DateOnly? BirthDate,
    string? SchoolClass,
    string? ParentName,
    string? ParentPhone,
    string? Note,
    string? Status,
    string? Version,
    bool? CloseEnrollments = null,
    DateOnly? EnrollmentEndDate = null) : ICommand;
