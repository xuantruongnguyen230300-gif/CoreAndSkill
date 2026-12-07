using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// POST /api/v1/trung-tam/subjects.
public sealed record CreateSubjectCommand(string Name) : ICommand<CreatedIdDto>;
