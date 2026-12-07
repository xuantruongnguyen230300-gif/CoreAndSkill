using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// DELETE /api/v1/trung-tam/subjects/{id} — xoá mềm; chặn khi còn lớp hoặc giáo viên dùng (MH-BR-03).
public sealed record DeleteSubjectCommand(Guid Id) : ICommand;
