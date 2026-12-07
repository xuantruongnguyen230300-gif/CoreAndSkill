using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// DELETE /api/v1/trung-tam/teachers/{id} — xoá mềm; chặn khi đang được gán cho lớp (GV-BR-04).
public sealed record DeleteTeacherCommand(Guid Id) : ICommand;
