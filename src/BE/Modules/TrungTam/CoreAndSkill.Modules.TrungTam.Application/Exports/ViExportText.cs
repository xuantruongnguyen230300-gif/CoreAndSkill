using System.Globalization;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;
using CoreAndSkill.Modules.TrungTam.Domain.Students;

namespace CoreAndSkill.Modules.TrungTam.Application.Exports;

// Chữ trong TỆP XUẤT của module Trung tâm — tiếng Việt cả tiêu đề lẫn giá trị (người dùng chốt 21/11/2026). Chỉ module này: tệp xuất của Core giữ
// khoá kỹ thuật (docs/wiki-core/be/16-i18n-va-ma-loi.md). Nhãn lấy đúng câu chữ của spec màn 40–42 (docs/Design/Screens/); ngày, tháng, thứ định dạng
// cố định bằng InvariantCulture — không phụ thuộc văn hoá của máy chủ. Tiền giữ là số nguyên đồng không phân cách (ReceivableRules.Money) để bảng
// tính đọc được là số.
internal static class ViExportText
{
    // Thứ 1..7 = Thứ hai … Chủ nhật (ClassScheduleDto.DayOfWeek). Thứ ngoài 1..7 không thể có — validator của lệnh tạo / sửa lớp chặn.
    private static readonly string[] DayNames = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

    public static string Date(DateOnly date) => date.ToString("dd/MM/yyyy", CultureInfo.InvariantCulture);

    public static string? Date(DateOnly? date) => date is { } value ? Date(value) : null;

    public static string Month(DateOnly date) => date.ToString("MM/yyyy", CultureInfo.InvariantCulture);

    public static string DayOfWeek(int dayOfWeek) => DayNames[dayOfWeek - 1];

    public static string StudentStatus(string code) => code switch
    {
        StudentStatusCodes.Studying => "Đang học",
        StudentStatusCodes.OnHold => "Bảo lưu",
        StudentStatusCodes.Left => "Nghỉ",
        _ => code,
    };

    public static string ReceivableStatus(string code) => code switch
    {
        ReceivableRules.StatusUnpaid => "Chưa đóng",
        ReceivableRules.StatusPartial => "Đóng một phần",
        ReceivableRules.StatusPaid => "Đã đóng đủ",
        _ => code,
    };

    // Tỉ lệ 0..1 → "90%", "66,7%": tối đa một chữ số thập phân, dấu phẩy như cách đọc tiếng Việt (cùng khuôn displayPercent của FE).
    public static string Percent(decimal ratio)
        => (Math.Round(ratio * 100m, 1, MidpointRounding.AwayFromZero)).ToString("0.#", CultureInfo.InvariantCulture).Replace('.', ',') + "%";
}
