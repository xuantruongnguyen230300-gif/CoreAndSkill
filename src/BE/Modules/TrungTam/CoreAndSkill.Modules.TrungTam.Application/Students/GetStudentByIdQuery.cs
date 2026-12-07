using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// GET /api/v1/trung-tam/students/{id}.
public sealed record GetStudentByIdQuery(Guid Id) : IQuery<StudentDto>;
