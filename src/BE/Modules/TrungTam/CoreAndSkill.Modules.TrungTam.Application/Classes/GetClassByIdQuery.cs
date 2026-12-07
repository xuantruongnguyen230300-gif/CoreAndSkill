using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// GET /api/v1/trung-tam/classes/{id}.
public sealed record GetClassByIdQuery(Guid Id) : IQuery<ClassDto>;
