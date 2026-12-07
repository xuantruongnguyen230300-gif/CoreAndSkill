using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// PUT /api/v1/trung-tam/teachers/{id} — thay toàn bộ hồ sơ, kể cả Status (mã chuỗi) và tập môn dạy. Version: token nhận từ GET gần
// nhất — docs/wiki-core/be/06-concurrency-control.md §6.3. Thiếu hoặc lệch ⇒ 409, không ghi gì.
public sealed record UpdateTeacherCommand(
    Guid Id,
    string FullName,
    string? Phone,
    string? Status,
    string? Note,
    IReadOnlyList<Guid> SubjectIds,
    string? Version) : ICommand;
