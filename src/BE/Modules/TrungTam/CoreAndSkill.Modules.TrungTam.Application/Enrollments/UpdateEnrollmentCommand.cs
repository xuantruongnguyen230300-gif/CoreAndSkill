using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

// PUT /api/v1/trung-tam/enrollments/{id} — ghi ngày ra / sửa ngày vào, ghi chú (GD-US-01). Học sinh và lớp không đổi được: đổi lớp là
// đóng ghi danh này và mở ghi danh mới (GD-BR-05). Version: token nhận từ GET gần nhất — 06-concurrency-control.md §6.3.
public sealed record UpdateEnrollmentCommand(
    Guid Id,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note,
    string? Version) : ICommand;
