using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Classes;

// Catalog lỗi mà chính entity Class trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3).
// Validator của Application chặn các ca này trước khi tới entity (và gắn đúng khoá fieldErrors); entity vẫn tự giữ bất biến để lối
// gọi bỏ qua validator không ghi được dữ liệu sai. Loại BusinessRule, KHÔNG Validation: lỗi Validation ở gốc envelope bắt buộc kèm
// fieldErrors (docs/contracts/auth.md §11), mà entity không biết tên trường trên dây.
public static class ClassDomainErrors
{
    public static readonly Error NameRequired = new(
        "TRUNGTAM.CLASS.NAME_REQUIRED", "Tên lớp học bắt buộc.", ErrorType.BusinessRule);

    public static readonly Error EndDateBeforeStart = new(
        "TRUNGTAM.CLASS.END_DATE_BEFORE_START", "Ngày kết thúc không được trước ngày bắt đầu.", ErrorType.BusinessRule);

    public static readonly Error ScheduleDayInvalid = new(
        "TRUNGTAM.CLASS.SCHEDULE_DAY_INVALID", "Thứ trong lịch học phải từ 1 (thứ hai) đến 7 (chủ nhật).", ErrorType.BusinessRule);

    public static readonly Error ScheduleTimeOrder = new(
        "TRUNGTAM.CLASS.SCHEDULE_TIME_ORDER", "Giờ kết thúc phải sau giờ bắt đầu.", ErrorType.BusinessRule);

    public static readonly Error ScheduleDuplicate = new(
        "TRUNGTAM.CLASS.SCHEDULE_DUPLICATE", "Hai dòng lịch của lớp trùng thứ và giờ bắt đầu.", ErrorType.BusinessRule);

    public static readonly Error FeeMonthInvalid = new(
        "TRUNGTAM.CLASS.FEE_MONTH_INVALID", "Tháng học phí phải là ngày đầu tháng.", ErrorType.BusinessRule);

    public static readonly Error FeeAmountInvalid = new(
        "TRUNGTAM.CLASS.FEE_AMOUNT_INVALID", "Học phí phải là số nguyên đồng, không âm.", ErrorType.BusinessRule);
}
