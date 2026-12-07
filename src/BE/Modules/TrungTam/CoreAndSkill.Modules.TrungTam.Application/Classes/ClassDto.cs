namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Một dòng lịch học trên dây. DayOfWeek: 1 = Thứ hai … 7 = Chủ nhật. StartTime, EndTime: "HH:mm" 24 giờ (ClassRules.TryParseTime).
public sealed record ClassScheduleDto(int DayOfWeek, string StartTime, string EndTime);

// Hình dạng một lớp học trên dây — danh sách (từng phần tử) và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/classes.md).
// Môn, giáo viên kèm tên (và trạng thái của giáo viên, để ô chọn của form Sửa giữ được giáo viên đã nghỉ — LH-AC-01.9).
// Schedules sắp theo thứ rồi giờ bắt đầu. Version là token đồng thời, opaque với client
// (docs/wiki-core/be/06-concurrency-control.md §6.3). Học phí KHÔNG nằm ở đây: nó phụ thuộc tháng (LH-BR-05) — dùng ba endpoint học phí.
public sealed record ClassDto(
    Guid Id,
    string Name,
    Guid SubjectId,
    string SubjectName,
    Guid? TeacherId,
    string? TeacherName,
    string? TeacherStatus,
    DateOnly StartDate,
    DateOnly? EndDate,
    string? Note,
    IReadOnlyList<ClassScheduleDto> Schedules,
    DateTimeOffset? CreatedAt,
    string Version);

// Một mức học phí đã đặt: áp từ FeeMonth (ngày đầu tháng) trở đi cho tới mức đặt kế tiếp.
public sealed record ClassFeeDto(DateOnly FeeMonth, decimal Amount);

// Mức học phí HIỆU LỰC của một tháng sau khi kế thừa (LH-BR-05). Amount và EffectiveFrom cùng null = chưa có mức.
// EffectiveFrom là tháng của mức đang áp: bằng Month khi tháng đó có mức riêng, trước Month khi kế thừa.
public sealed record ClassEffectiveFeeDto(DateOnly Month, decimal? Amount, DateOnly? EffectiveFrom);
