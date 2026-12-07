using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// PUT /api/v1/trung-tam/classes/{id} — thay toàn bộ thông tin và lịch học. KHÔNG có học phí: đặt mức là SetClassFeeCommand. Version: token
// nhận từ GET gần nhất — docs/wiki-core/be/06-concurrency-control.md §6.3. Thiếu hoặc lệch ⇒ 409, không ghi gì.
public sealed record UpdateClassCommand(
    Guid Id,
    string Name,
    Guid? SubjectId,
    Guid? TeacherId,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note,
    IReadOnlyList<ClassScheduleRow> Schedules,
    string? Version) : ICommand;
