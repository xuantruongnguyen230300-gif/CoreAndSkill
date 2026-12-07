using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Classes;

// Một mức học phí của lớp, có hiệu lực từ một tháng — bảng trung_tam.class_fee (LH-BR-04…06). Dòng chỉ sinh khi người dùng nhập mức
// mới; tháng không có dòng thì kế thừa mức của tháng nhập gần nhất trước nó (luật suy ra ở Application: ClassFeeResolver).
// Thuộc aggregate Class. Mỗi lớp một mức cho mỗi tháng nhập (unique có mệnh đề is_deleted = false): nhập lại cùng tháng là ghi đè.
public sealed class ClassFee : BaseEntity, ITenantScoped
{
    // numeric(18,0): trần của cột.
    public const decimal MaxAmount = 999_999_999_999_999_999m;

    public Guid TenantId { get; init; }

    public Guid ClassId { get; private set; }

    // Ngày ĐẦU tháng (ck_class_fee_month_first_day); mức áp từ tháng này trở đi.
    public DateOnly FeeMonth { get; private set; }

    // Đồng, số nguyên, >= 0 (CH-BR-01; ck_class_fee_amount).
    public decimal Amount { get; private set; }

    private ClassFee()
    {
        // EF Core cần ctor không tham số.
    }

    // Số tiền hợp lệ: nguyên đồng, từ 0 tới trần của cột. Validator của Application dùng chung hàm này.
    public static bool IsValidAmount(decimal amount) => amount >= 0 && amount <= MaxAmount && amount == decimal.Truncate(amount);

    // Kiểm tháng và số tiền; null = hợp lệ. Dùng chung cho mọi lối đặt mức (Thêm lớp, đặt mức riêng).
    internal static Error? Check(DateOnly month, decimal amount)
    {
        if (month.Day != 1)
            return ClassDomainErrors.FeeMonthInvalid;

        if (!IsValidAmount(amount))
            return ClassDomainErrors.FeeAmountInvalid;

        return null;
    }

    internal static ClassFee Create(Guid classId, DateOnly month, decimal amount)
        => new() { ClassId = classId, FeeMonth = month, Amount = amount };

    internal void SetAmount(decimal amount) => Amount = amount;
}
