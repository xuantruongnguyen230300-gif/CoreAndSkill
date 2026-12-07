using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// GET /api/v1/trung-tam/subjects/{id}.
public sealed record GetSubjectByIdQuery(Guid Id) : IQuery<SubjectDto>;
