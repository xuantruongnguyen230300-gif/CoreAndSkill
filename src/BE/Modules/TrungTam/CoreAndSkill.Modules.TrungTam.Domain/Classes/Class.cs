using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Classes;

// Lớp học — bảng trung_tam.class kèm class_schedule và class_fee (spec/trung-tam-day-them/lop-hoc/business-rules.md §5). Dữ liệu của
// một trung tâm (ITenantScoped); xoá mềm qua BaseEntity. Tên kiểu `Class` chỉ là tên C#; ràng buộc đặt tên của ADR-0167 quyết định 3
// (không trường JSON, thuộc tính, biến nào tên trơn `class`) áp cho mọi định danh còn lại.
//
// Bắt buộc: Tên, Môn, Ngày bắt đầu, Học phí ban đầu; giáo viên, ngày kết thúc không (LH-BR-01); lớp KHÔNG có phòng (người dùng chốt 2026-11-21, đi trước spec). Lịch học và mức học phí là con của
// aggregate: thêm, gỡ, đặt qua các method dưới — việc môn, giáo viên có tồn tại (cần đọc bảng khác) là của handler.
public sealed class Class : BaseEntity, ITenantScoped
{
    private readonly List<ClassSchedule> _schedules = [];
    private readonly List<ClassFee> _fees = [];

    public Guid TenantId { get; init; }

    public string Name { get; private set; } = string.Empty;
    public Guid SubjectId { get; private set; }
    public Guid? TeacherId { get; private set; }
    public DateOnly StartDate { get; private set; }
    public DateOnly? EndDate { get; private set; }
    public string? Note { get; private set; }

    // Dòng lịch đang dùng — chỉ dòng chưa xoá mềm (query filter lúc nạp; Replace đánh dấu IsDeleted ngay trên bản đang theo dõi).
    public IReadOnlyCollection<ClassSchedule> Schedules => _schedules;

    // Các mức học phí đã đặt — chỉ dòng chưa xoá mềm.
    public IReadOnlyCollection<ClassFee> Fees => _fees;

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private Class()
    {
        // EF Core cần ctor không tham số.
    }

    // Lớp mới kèm mức học phí ban đầu, áp từ tháng của Ngày bắt đầu (LH-BR-01, LH-AC-01.1).
    public static Result<Class> Create(
        string name,
        Guid subjectId,
        Guid? teacherId,
        DateOnly startDate,
        DateOnly? endDate,
        string? note,
        IReadOnlyCollection<ClassScheduleInput> schedules,
        decimal initialFee)
    {
        var normalizedName = TextNormalizer.CollapseWhitespace(name);
        var error = CheckInvariants(normalizedName, startDate, endDate, schedules);
        if (error is not null)
            return Result.Failure<Class>(error);

        var feeMonth = FirstDayOfMonth(startDate);
        var feeError = ClassFee.Check(feeMonth, initialFee);
        if (feeError is not null)
            return Result.Failure<Class>(feeError);

        var created = new Class
        {
            Name = normalizedName,
            SubjectId = subjectId,
            TeacherId = teacherId,
            StartDate = startDate,
            EndDate = endDate,
            Note = TextNormalizer.NormalizeOptional(note),
        };
        created.ReplaceSchedules(schedules);
        created._fees.Add(ClassFee.Create(created.Id, feeMonth, initialFee));
        return Result.Success(created);
    }

    // Sửa thông tin và lịch học (LH-US-01). KHÔNG đụng học phí: đặt mức là thao tác riêng, quyền riêng (LH-BR-07).
    public Result Update(
        string name,
        Guid subjectId,
        Guid? teacherId,
        DateOnly startDate,
        DateOnly? endDate,
        string? note,
        IReadOnlyCollection<ClassScheduleInput> schedules)
    {
        var normalizedName = TextNormalizer.CollapseWhitespace(name);
        var error = CheckInvariants(normalizedName, startDate, endDate, schedules);
        if (error is not null)
            return Result.Failure(error);

        Name = normalizedName;
        SubjectId = subjectId;
        TeacherId = teacherId;
        StartDate = startDate;
        EndDate = endDate;
        Note = TextNormalizer.NormalizeOptional(note);
        ReplaceSchedules(schedules);
        return Result.Success();
    }

    // Đặt mức học phí áp từ `month` trở đi (LH-BR-06). Tháng đã có mức thì ghi đè mức đó; các tháng khác giữ nguyên. Không sửa ngược
    // khoản phải thu đã tạo — khoản chụp số tiền lúc tạo (HP-BR-02), nên chỗ này không có gì để đụng.
    public Result SetFee(DateOnly month, decimal amount)
    {
        var error = ClassFee.Check(month, amount);
        if (error is not null)
            return Result.Failure(error);

        var existing = _fees.FirstOrDefault(f => !f.IsDeleted && f.FeeMonth == month);
        if (existing is null)
            _fees.Add(ClassFee.Create(Id, month, amount));
        else
            existing.SetAmount(amount);

        return Result.Success();
    }

    // Xoá mềm cả lịch học và mức học phí. Việc chặn "đã có ghi danh" (LH-BR-08) là của handler, vì cần đọc bảng khác.
    public void Remove()
    {
        IsDeleted = true;
        foreach (var schedule in _schedules)
            schedule.IsDeleted = true;
        foreach (var fee in _fees)
            fee.IsDeleted = true;
    }

    public static DateOnly FirstDayOfMonth(DateOnly date) => new(date.Year, date.Month, 1);

    private static Error? CheckInvariants(
        string normalizedName,
        DateOnly startDate,
        DateOnly? endDate,
        IReadOnlyCollection<ClassScheduleInput> schedules)
    {
        if (normalizedName.Length == 0)
            return ClassDomainErrors.NameRequired;

        if (endDate is not null && endDate.Value < startDate)
            return ClassDomainErrors.EndDateBeforeStart;

        var seen = new HashSet<(int, TimeOnly)>();
        foreach (var schedule in schedules)
        {
            if (schedule.DayOfWeek is < 1 or > 7)
                return ClassDomainErrors.ScheduleDayInvalid;

            if (schedule.EndTime <= schedule.StartTime)
                return ClassDomainErrors.ScheduleTimeOrder;

            if (!seen.Add((schedule.DayOfWeek, schedule.StartTime)))
                return ClassDomainErrors.ScheduleDuplicate;
        }

        return null;
    }

    // Thay toàn bộ lịch: gỡ dòng không còn trong tập mới, thêm dòng mới, giữ dòng trùng khoá (thứ, giờ bắt đầu) và chỉ cập nhật giờ
    // kết thúc nếu đổi. Khoá của dòng là (thứ, giờ bắt đầu) — cùng khoá với unique index nên không bao giờ gỡ rồi thêm lại cùng khoá.
    private void ReplaceSchedules(IReadOnlyCollection<ClassScheduleInput> schedules)
    {
        var wanted = schedules.ToDictionary(s => (s.DayOfWeek, s.StartTime));

        foreach (var current in _schedules.Where(s => !s.IsDeleted))
        {
            if (wanted.Remove((current.DayOfWeek, current.StartTime), out var input))
            {
                if (current.EndTime != input.EndTime)
                    current.SetEndTime(input.EndTime);
            }
            else
            {
                current.IsDeleted = true;
            }
        }

        foreach (var input in wanted.Values)
            _schedules.Add(ClassSchedule.Create(Id, input));
    }
}
