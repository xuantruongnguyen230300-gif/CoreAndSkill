namespace CoreAndSkill.Modules.TrungTam.Application.Classes;

// Quy tắc suy ra MỨC HỌC PHÍ HIỆU LỰC (LH-BR-05): mức của tháng M là mức đã nhập ở tháng gần nhất KHÔNG SAU M. Không có mức nào như
// vậy thì chưa có mức — gồm cả tháng trước tháng bắt đầu của lớp, vì dòng đầu tiên luôn là học phí ban đầu ở tháng bắt đầu.
// Menu Học phí gọi lại quy tắc này khi tạo khoản phải thu (HP-BR-02).
public static class ClassFeeResolver
{
    // `fees` có thể ở thứ tự bất kỳ; `month` là ngày đầu tháng (hay ngày bất kỳ của tháng — chỉ năm, tháng được dùng).
    public static ClassEffectiveFeeDto Resolve(IEnumerable<ClassFeeDto> fees, DateOnly month)
    {
        var firstOfMonth = new DateOnly(month.Year, month.Month, 1);

        ClassFeeDto? effective = null;
        foreach (var fee in fees)
        {
            if (fee.FeeMonth <= firstOfMonth && (effective is null || fee.FeeMonth > effective.FeeMonth))
                effective = fee;
        }

        return effective is null
            ? new ClassEffectiveFeeDto(firstOfMonth, null, null)
            : new ClassEffectiveFeeDto(firstOfMonth, effective.Amount, effective.FeeMonth);
    }
}
