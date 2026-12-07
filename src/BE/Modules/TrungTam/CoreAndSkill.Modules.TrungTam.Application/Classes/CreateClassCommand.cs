using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Một dòng lịch trong thân Thêm / Sửa lớp. Mọi ô nullable để thiếu ô vào validator (REQUIRED ở đúng ô của đúng dòng) chứ không vào
// lỗi đọc thân. StartTime, EndTime: "HH:mm" 24 giờ.
public sealed record ClassScheduleRow(int? DayOfWeek, string? StartTime, string? EndTime);

// POST /api/v1/trung-tam/classes — docs/contracts/du-an/classes.md. Thêm lớp CŨNG là một lần đặt mức học phí (InitialFee, áp từ tháng của
// StartDate) nên endpoint đòi cả `trung-tam.classes.create` lẫn `trung-tam.classes.set-fee` (LH-BR-07). Schedules rỗng hợp lệ (LH-BR-02).
public sealed record CreateClassCommand(
    string Name,
    Guid? SubjectId,
    Guid? TeacherId,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note,
    IReadOnlyList<ClassScheduleRow> Schedules,
    decimal? InitialFee) : ICommand<CreatedIdDto>;
