using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Subjects;

// PUT /api/v1/trung-tam/subjects/{id}. Version: token nhận từ GET gần nhất — docs/wiki-core/be/06-concurrency-control.md §6.3.
// Thiếu hoặc lệch ⇒ 409, không ghi gì.
public sealed record UpdateSubjectCommand(Guid Id, string Name, string? Version) : ICommand;
