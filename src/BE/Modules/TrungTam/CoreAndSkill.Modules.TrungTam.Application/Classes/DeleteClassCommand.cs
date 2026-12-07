using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// DELETE /api/v1/trung-tam/classes/{id} — xoá mềm; chặn khi lớp đã có ghi danh (LH-BR-08).
public sealed record DeleteClassCommand(Guid Id) : ICommand;
