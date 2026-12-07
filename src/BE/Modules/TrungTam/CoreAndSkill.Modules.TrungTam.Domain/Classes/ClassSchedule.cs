using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Classes;

// Một dòng lịch học của lớp — bảng trung_tam.class_schedule (LH-BR-02). Thuộc aggregate Class: chỉ Class tạo, sửa và gỡ nó.
// Gỡ là xoá mềm; cặp (thứ, giờ bắt đầu) đang hoạt động của một lớp là duy nhất (unique có mệnh đề is_deleted = false).
public sealed class ClassSchedule : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid ClassId { get; private set; }

    // 1 = Thứ hai … 7 = Chủ nhật (ck_class_schedule_day).
    public int DayOfWeek { get; private set; }
    public TimeOnly StartTime { get; private set; }
    public TimeOnly EndTime { get; private set; }

    private ClassSchedule()
    {
        // EF Core cần ctor không tham số.
    }

    internal static ClassSchedule Create(Guid classId, ClassScheduleInput input)
        => new() { ClassId = classId, DayOfWeek = input.DayOfWeek, StartTime = input.StartTime, EndTime = input.EndTime };

    internal void SetEndTime(TimeOnly endTime) => EndTime = endTime;
}

// Một dòng lịch do người dùng nhập — đầu vào của Class.Create / Class.Update.
public sealed record ClassScheduleInput(int DayOfWeek, TimeOnly StartTime, TimeOnly EndTime);
