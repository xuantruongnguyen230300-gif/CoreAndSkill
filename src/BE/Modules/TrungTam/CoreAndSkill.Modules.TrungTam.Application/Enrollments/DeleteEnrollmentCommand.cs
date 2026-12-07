using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

// DELETE /api/v1/trung-tam/enrollments/{id} — huỷ ghi danh nhầm (xoá mềm); chặn khi đã có điểm danh hoặc khoản phải thu (GD-BR-06).
public sealed record DeleteEnrollmentCommand(Guid Id) : ICommand;
