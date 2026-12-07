using System.Globalization;
using CoreAndSkill.Modules.TrungTam.Application.Students;

namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// Độ dài, allowlist, trần và các phép suy ra của Học phí — khớp spec/trung-tam-day-them/hoc-phi/business-rules.md §5 và cấu hình EF.
// Mọi con số "đã thu", "còn nợ", "trạng thái" của khoản là SUY RA (HP-BR-05, HP-BR-13): không có cột lưu, tính ở một chỗ này.
public static class ReceivableRules
{
    // Ghi chú, lý do (sửa số phải thu, đánh dấu đã thanh toán, ghi nhận, huỷ giao dịch) — khớp varchar(500) của receivable.note, payment.note.
    public const int NoteMaxLength = 500;
    public const int SearchTextMaxLength = 200;

    // Q-63: bảng học sinh còn nợ nhiều nhất của trang chủ doanh thu luôn tối đa 10 dòng.
    public const int TopDebtorsLimit = 10;

    // Ô chọn Học sinh của bộ lọc: không phân trang, trả tối đa Limit dòng.
    public const int StudentOptionsDefaultLimit = 20;
    public const int StudentOptionsMaxLimit = 50;

    // Trần số lớp của ô chọn Lớp (không phân trang, lọc cục bộ ở FE) — lưới an toàn, không phải giới hạn nghiệp vụ.
    public const int ClassOptionsLimit = 1000;

    // Số vòng thử sinh mã tham chiếu trùng với mã đã có (kể cả khoản đã xoá). Không gian mã ~8,5e11 nên một vòng đã đủ; vòng thừa chỉ là lưới an toàn.
    public const int ReferenceCodeMaxRounds = 5;

    public static readonly IReadOnlyList<string> SortByAllowlist = ["student", "billingMonth", "amount", "remaining"];

    // Mặc định: tháng mới nhất trước (màn Học phí). Chỉ áp khi request KHÔNG gửi sortBy — gửi sortBy thì sortDescending theo request.
    public const string DefaultSortBy = "billingMonth";
    public const bool DefaultSortDescending = true;

    public const string StatusUnpaid = "unpaid";
    public const string StatusPartial = "partial";
    public const string StatusPaid = "paid";

    public static readonly IReadOnlyList<string> Statuses = [StatusUnpaid, StatusPartial, StatusPaid];

    // Lý do một lớp không tạo được khoản ở lệnh Tạo phiếu thu tháng (HP-TB-01): lớp chưa chạy ở tháng đó, hoặc chưa có mức học phí hiệu lực.
    public const string SkipNotRunning = "not_running";
    public const string SkipNoFee = "no_fee";

    // HP-BR-05. Đã đóng đủ khi tổng đã thu >= số phải thu — kể cả số phải thu = 0. Chưa đóng: chưa thu đồng nào và còn số phải thu.
    public static string StatusOf(decimal amount, decimal paid)
    {
        if (paid >= amount)
            return StatusPaid;

        return paid > 0 ? StatusPartial : StatusUnpaid;
    }

    // HP-BR-13: còn nợ = số phải thu − tổng đã thu, chỉ tính khi > 0.
    public static decimal RemainingOf(decimal amount, decimal paid) => amount > paid ? amount - paid : 0m;

    // Số tiền ra messageParams / nhật ký: nguyên đồng, không phần thập phân thừa, không phụ thuộc văn hoá.
    public static string Money(decimal amount) => decimal.Truncate(amount).ToString(CultureInfo.InvariantCulture);

    // "Hôm nay" theo giờ của trung tâm — cùng múi giờ với luật ngày sinh, ngày điểm danh.
    public static DateOnly Today(TimeProvider timeProvider)
        => DateOnly.FromDateTime(timeProvider.GetUtcNow().ToOffset(StudentRules.CenterUtcOffset).DateTime);

    public static DateOnly FirstDayOfMonth(DateOnly date) => new(date.Year, date.Month, 1);

    public static DateOnly LastDayOfMonth(DateOnly date) => new(date.Year, date.Month, DateTime.DaysInMonth(date.Year, date.Month));

    // HP-AC-01.10, HP-TB-10 (Q-06): tháng xa nhất tạo được là THÁNG KẾ TIẾP của tháng hiện tại; tháng đã qua và tháng hiện tại đều được.
    public static DateOnly MaxBillingMonth(TimeProvider timeProvider) => FirstDayOfMonth(Today(timeProvider)).AddMonths(1);

    // Ngày thu người dùng chọn → thời điểm UTC (luật E27): 00:00 giờ trung tâm của ngày đó.
    public static DateTimeOffset ToPaidAt(DateOnly paidDate)
        => new DateTimeOffset(paidDate.ToDateTime(TimeOnly.MinValue), StudentRules.CenterUtcOffset).ToUniversalTime();

    // Thời điểm thu → ngày thu theo giờ trung tâm (để hiện đúng ngày người dùng đã chọn, không lệch múi giờ của trình duyệt).
    public static DateOnly PaidDateOf(DateTimeOffset paidAt)
        => DateOnly.FromDateTime(paidAt.ToOffset(StudentRules.CenterUtcOffset).DateTime);

    // HP-BR-02: lớp "chạy" ở tháng M khi khoảng [ngày bắt đầu, ngày kết thúc] của lớp chạm tháng đó (kết thúc trống = chưa kết thúc).
    // Lớp bắt đầu giữa tháng vẫn chạy ở tháng đó (HP-BR-03 thu đủ tháng); lớp kết thúc 30/11 không chạy ở 12/2026 (HP-AC-01.9).
    public static bool IsClassRunningIn(DateOnly month, DateOnly classStart, DateOnly? classEnd)
        => classStart <= LastDayOfMonth(month) && (classEnd is null || classEnd.Value >= FirstDayOfMonth(month));
}

// Tách chuỗi status ("unpaid,partial") thành tập trạng thái; một mã lạ làm cả chuỗi không hợp lệ.
internal static class ReceivableStatusFilter
{
    public static bool TryParse(string? raw, out IReadOnlyList<string> statuses)
    {
        var result = new List<string>();
        statuses = result;
        if (string.IsNullOrWhiteSpace(raw))
            return true;

        foreach (var token in raw.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries))
        {
            if (!ReceivableRules.Statuses.Contains(token))
                return false;
            if (!result.Contains(token))
                result.Add(token);
        }

        return true;
    }
}
