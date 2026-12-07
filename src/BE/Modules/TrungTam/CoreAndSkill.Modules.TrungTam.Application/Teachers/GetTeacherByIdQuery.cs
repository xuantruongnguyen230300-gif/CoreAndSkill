using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// GET /api/v1/trung-tam/teachers/{id}.
public sealed record GetTeacherByIdQuery(Guid Id) : IQuery<TeacherDto>;
