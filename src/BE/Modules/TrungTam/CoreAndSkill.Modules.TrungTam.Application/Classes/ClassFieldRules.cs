using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Classes;
using FluentValidation;
using FluentValidation.Results;

namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Bộ rule dùng chung cho lệnh Thêm và Sửa lớp, và cho các lệnh học phí — một chỗ giữ độ dài, luật ngày, luật lịch học và luật số tiền
// (LH-BR-01, LH-BR-02, CH-BR-01). Mỗi chuỗi rule dừng ở lỗi đầu tiên (Cascade Stop) để một ô chỉ ra MỘT mã.
internal static class ClassFieldRules
{
    public static IRuleBuilderOptions<T, string> NameRules<T>(this IRuleBuilderInitial<T, string> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .Must(name => !string.IsNullOrWhiteSpace(name)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(ClassRules.NameMaxLength).WithErrorCode(CommonErrors.MaxLength.Code);

    public static IRuleBuilderOptions<T, string?> OptionalText<T>(this IRuleBuilder<T, string?> rule, int maxLength)
        => rule.MaximumLength(maxLength).WithErrorCode(CommonErrors.MaxLength.Code);

    // Id bắt buộc: vắng, null hay Guid.Empty đều là REQUIRED.
    public static IRuleBuilderOptions<T, Guid?> RequiredId<T>(this IRuleBuilder<T, Guid?> rule)
        => rule.Must(id => id is not null && id.Value != Guid.Empty).WithErrorCode(CommonErrors.Required.Code);

    public static IRuleBuilderOptions<T, DateOnly?> RequiredDate<T>(this IRuleBuilder<T, DateOnly?> rule)
        => rule.NotNull().WithErrorCode(CommonErrors.Required.Code);

    // LH-BR-01: ngày kết thúc (nếu có) không trước ngày bắt đầu. Ngày bắt đầu vắng thì để rule bắt buộc của nó báo.
    public static IRuleBuilderOptions<T, DateOnly?> EndDateNotBeforeStart<T>(
        this IRuleBuilder<T, DateOnly?> rule, Func<T, DateOnly?> startDate)
        => rule
            .Must((command, endDate) =>
            {
                var start = startDate(command);
                return endDate is null || start is null || endDate.Value >= start.Value;
            })
            .WithErrorCode(ClassDomainErrors.EndDateBeforeStart.Code);

    // Số tiền: bắt buộc (vắng hay null là REQUIRED), rồi nguyên đồng không âm trong trần của cột (FORMAT) — CH-BR-01, CH-TB-07.
    public static IRuleBuilderOptions<T, decimal?> FeeAmountRules<T>(this IRuleBuilderInitial<T, decimal?> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .NotNull().WithErrorCode(CommonErrors.Required.Code)
            .Must(amount => amount is null || ClassFee.IsValidAmount(amount.Value)).WithErrorCode(CommonErrors.Format.Code);

    // Tháng học phí: bắt buộc, và là NGÀY ĐẦU tháng (LH-BR-05; ck_class_fee_month_first_day).
    public static IRuleBuilderOptions<T, DateOnly?> FeeMonthRules<T>(this IRuleBuilderInitial<T, DateOnly?> rule)
        => rule
            .Cascade(CascadeMode.Stop)
            .NotNull().WithErrorCode(CommonErrors.Required.Code)
            .Must(month => month is null || month.Value.Day == 1).WithErrorCode(CommonErrors.Format.Code);

    // Lịch học (LH-BR-02): không bắt buộc, tối đa MaxSchedules dòng. Mỗi dòng cần thứ 1–7, giờ bắt đầu, giờ kết thúc dạng "HH:mm",
    // giờ kết thúc SAU giờ bắt đầu; hai dòng không trùng cả thứ lẫn giờ bắt đầu. Lỗi gắn vào đúng ô của đúng dòng — khoá fieldErrors
    // dạng Schedules[chỉ số từ 0].DayOfWeek | StartTime | EndTime, cùng dạng FluentValidation tự dựng cho RuleForEach. Viết tay một
    // rule trên cả danh sách vì luật trùng cần so các dòng với nhau. Dòng trùng là dòng ĐỨNG SAU (khoá đã gặp ở dòng trước), gắn vào StartTime.
    public static IRuleBuilderOptionsConditions<T, IReadOnlyList<ClassScheduleRow>> ScheduleRules<T>(
        this IRuleBuilder<T, IReadOnlyList<ClassScheduleRow>> rule)
        => rule
            .MaximumItems(ClassRules.MaxSchedules)
            .Custom((rows, context) =>
            {
                if (rows is null)
                    return;

                var seen = new HashSet<(int, TimeOnly)>();
                for (var i = 0; i < rows.Count; i++)
                {
                    var row = rows[i];
                    var prefix = $"Schedules[{i}]";
                    if (row is null)
                    {
                        Fail(context, prefix, CommonErrors.Required.Code);
                        continue;
                    }

                    var dayOk = false;
                    if (row.DayOfWeek is null)
                        Fail(context, prefix + ".DayOfWeek", CommonErrors.Required.Code);
                    else if (row.DayOfWeek is < 1 or > 7)
                        Fail(context, prefix + ".DayOfWeek", CommonErrors.Format.Code);
                    else
                        dayOk = true;

                    var startOk = TryTime(context, prefix + ".StartTime", row.StartTime, out var start);
                    var endOk = TryTime(context, prefix + ".EndTime", row.EndTime, out var end);

                    if (startOk && endOk && end <= start)
                        Fail(context, prefix + ".EndTime", ClassDomainErrors.ScheduleTimeOrder.Code);

                    if (dayOk && startOk && !seen.Add((row.DayOfWeek!.Value, start)))
                        Fail(context, prefix + ".StartTime", ClassDomainErrors.ScheduleDuplicate.Code);
                }
            });

    // Dòng lịch đã qua validator → danh sách đầu vào của entity.
    public static IReadOnlyList<ClassScheduleInput> ToScheduleInputs(IReadOnlyList<ClassScheduleRow> rows)
        => rows
            .Select(row =>
            {
                ClassRules.TryParseTime(row.StartTime, out var start);
                ClassRules.TryParseTime(row.EndTime, out var end);
                return new ClassScheduleInput(row.DayOfWeek!.Value, start, end);
            })
            .ToList();

    private static bool TryTime<T>(ValidationContext<T> context, string property, string? value, out TimeOnly time)
    {
        time = default;
        if (string.IsNullOrWhiteSpace(value))
        {
            Fail(context, property, CommonErrors.Required.Code);
            return false;
        }

        if (!ClassRules.TryParseTime(value, out time))
        {
            Fail(context, property, CommonErrors.Format.Code);
            return false;
        }

        return true;
    }

    // Câu hiển thị không nằm ở BE (luật R8): thông điệp của failure chỉ là chính mã; ra dây chỉ có mã (ValidationRunner).
    private static void Fail<T>(ValidationContext<T> context, string property, string code)
        => context.AddFailure(new ValidationFailure(property, code) { ErrorCode = code });
}
