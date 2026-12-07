namespace CoreAndSkill.Modules.TrungTam.Application.Receivables;

// Hình dạng một khoản phải thu trên dây — danh sách (từng phần tử) và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/receivables.md).
// Paid, Remaining, Status, PaymentCount là số SUY RA (HP-BR-05, HP-BR-13) từ Amount và các giao dịch thu chưa huỷ. Status: "unpaid" | "partial" |
// "paid" (ReceivableRules.StatusOf). PaymentCount cho màn biết khi nào khoá "Xoá khoản" (HP-TB-07). BillingMonth là ngày ĐẦU tháng. Note là
// lý do của lần sửa số phải thu gần nhất. Version là token đồng thời, opaque với client (docs/wiki-core/be/06-concurrency-control.md §6.3).
public sealed record ReceivableDto(
    Guid Id,
    Guid EnrollmentId,
    Guid StudentId,
    string StudentName,
    Guid ClassId,
    string ClassName,
    DateOnly BillingMonth,
    decimal Amount,
    decimal Paid,
    decimal Remaining,
    string Status,
    string ReferenceCode,
    int PaymentCount,
    string? Note,
    DateTimeOffset? CreatedAt,
    string Version);

// Một dòng của bảng học sinh còn nợ nhiều nhất (trang chủ doanh thu, Q-63): MỘT dòng cho mỗi học sinh, cộng dồn MỌI tháng, MỌI lớp. ClassCount: số lớp
// có khoản còn nợ > 0; ClassName chỉ có khi ClassCount = 1 (nhiều lớp thì null — FE hiện "Nhiều lớp"). OldestMonth: ngày ĐẦU của tháng học phí sớm nhất còn
// nợ; MonthCount: số tháng học phí khác nhau còn nợ > 0. Remaining: tổng phần còn nợ không âm của từng khoản (HP-BR-13).
public sealed record TopDebtorDto(
    Guid StudentId,
    string StudentName,
    int ClassCount,
    string? ClassName,
    DateOnly OldestMonth,
    int MonthCount,
    decimal Remaining);

// Ba tổng của TOÀN BỘ khoản khớp bộ lọc, mọi trang (HP-AC-04.5). Remaining cộng phần còn nợ của từng khoản (không âm).
public sealed record ReceivableTotalsDto(int Count, decimal Amount, decimal Paid, decimal Remaining);

// Một giao dịch thu CHƯA huỷ của khoản. PaidAt là thời điểm UTC; PaidDate là ngày thu theo giờ trung tâm — FE hiện PaidDate. Source:
// "cash" | "bank_transfer" | "adjustment". ExternalTxnId: 📐 chỉ có với giao dịch nhận từ ngân hàng (FE ẩn nút Huỷ khi có). RecordedBy: tên đăng nhập
// người ghi (cột created_by).
public sealed record PaymentDto(
    Guid Id,
    decimal Amount,
    DateTimeOffset PaidAt,
    DateOnly PaidDate,
    string Source,
    string? ExternalTxnId,
    string? Note,
    string? RecordedBy,
    DateTimeOffset? CreatedAt);

// Kết quả ghi nhận thu tiền / đánh dấu đã thanh toán: trạng thái MỚI của khoản và số còn nợ, để dựng toast HP-TB-05 mà không tải lại.
public sealed record PaymentRecordedDto(Guid PaymentId, string Status, decimal Paid, decimal Remaining);

// Một lớp không tạo được khoản ở lệnh Tạo phiếu thu tháng (HP-TB-01). Reason: "not_running" (lớp chưa chạy ở tháng đó) | "no_fee" (chưa có mức học phí hiệu lực).
public sealed record MonthlyReceivablesSkippedClassDto(Guid ClassId, string ClassName, string Reason);

// Kết quả Tạo phiếu thu tháng (HP-TB-02). Month là ngày đầu tháng đã tạo. HP-TB-01 KHÔNG phải lỗi: nó là một phần kết quả thành công.
public sealed record MonthlyReceivablesResultDto(
    DateOnly Month,
    int CreatedCount,
    int ExistingCount,
    IReadOnlyList<MonthlyReceivablesSkippedClassDto> SkippedClasses);

// Một lựa chọn của ô chọn Lớp ở bộ lọc và hộp Tạo phiếu thu tháng. SubjectName là mô tả của option.
public sealed record ReceivableClassOptionDto(Guid Id, string Name, string SubjectName);

// Một lựa chọn của ô chọn Học sinh ở bộ lọc (mọi trạng thái — học sinh đã nghỉ vẫn có thể còn nợ). BirthDate, SchoolClass để phân biệt hai học sinh trùng họ tên.
public sealed record ReceivableStudentOptionDto(Guid Id, string FullName, DateOnly? BirthDate, string? SchoolClass);
