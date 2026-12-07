using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// DELETE /api/v1/trung-tam/students/{id} — xoá mềm; chặn khi đã có ghi danh (HS-BR-03).
public sealed record DeleteStudentCommand(Guid Id) : ICommand;
