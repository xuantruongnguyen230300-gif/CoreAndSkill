using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Permissions;
using CoreAndSkill.Core.Web.Security;
using CoreAndSkill.Modules.TrungTam.Application.Permissions;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace CoreAndSkill.Modules.TrungTam.Endpoints.Controllers;

// Menu Học phí — hợp đồng: card của hai tài nguyên receivables và payments (docs/contracts/du-an/receivables.md, payments.md); nghiệp vụ:
// spec/trung-tam-day-them/hoc-phi/business-rules.md. Quyền theo thao tác (HP §4): xem khoản = receivables.read, Tạo phiếu thu tháng = receivables.create,
// sửa số phải thu = receivables.update, xoá khoản = receivables.delete, Đánh dấu đã thanh toán = receivables.mark-paid (thao tác riêng); xem giao
// dịch = payments.read, ghi nhận = payments.create, huỷ = payments.delete. KHÔNG có sửa giao dịch (payments không có update): huỷ rồi ghi lại.
// Đường tĩnh (monthly, totals, top-debtors, class-options, student-options) không đụng `{id:guid}`.
[ApiController]
[Route(ReceivablesRoute)]
public sealed class ReceivablesController(ISender mediator) : ApiControllerBase
{
    private const string ReceivablesRoute = TrungTamRoutes.V1 + "/receivables";

    [HttpGet]
    [RequirePermission(TrungTamPermissions.ReceivablesRead)]
    public async Task<IActionResult> GetList([FromQuery] GetReceivablesListQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Xuất danh sách nợ — docs/contracts/exports.md §1; quyền xuất là quyền RIÊNG, không dùng lại quyền đọc. Nhánh lỗi là envelope; nhánh thành công
    // là chính tệp, cả hai do HandleExport dựng (ADR-0064). [RequireAntiforgery]: GET này ghi nhật ký kiểm toán nên kiểm X-XSRF-TOKEN như lệnh ghi
    // (ADR-0062, luật S20).
    [HttpGet("export")]
    [RequireAntiforgery]
    [RequirePermission(TrungTamPermissions.ReceivablesExport)]
    public async Task<IActionResult> Export([FromQuery] ExportReceivablesCommand command, CancellationToken ct)
        => HandleExport(await mediator.Send(command, ct));

    // Ba tổng của toàn bộ khoản khớp CÙNG bộ lọc với danh sách (dải số liệu của màn).
    [HttpGet("totals")]
    [RequirePermission(TrungTamPermissions.ReceivablesRead)]
    public async Task<IActionResult> GetTotals([FromQuery] GetReceivableTotalsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    // Học sinh còn nợ nhiều nhất của trang chủ doanh thu — không tham số, tối đa 10 dòng. Đường tĩnh, không đụng `{id:guid}`.
    [HttpGet("top-debtors")]
    [RequirePermission(TrungTamPermissions.ReceivablesRead)]
    public async Task<IActionResult> GetTopDebtors(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetTopDebtorsQuery(), ct));

    // Nguồn ô chọn Lớp — chỉ đòi quyền Xem khoản phải thu, không đòi quyền Xem lớp học.
    [HttpGet("class-options")]
    [RequirePermission(TrungTamPermissions.ReceivablesRead)]
    public async Task<IActionResult> GetClassOptions(CancellationToken ct)
        => HandleResult(await mediator.Send(new GetReceivableClassOptionsQuery(), ct));

    // Nguồn ô chọn Học sinh của bộ lọc — chỉ đòi quyền Xem khoản phải thu, không đòi quyền Xem học sinh.
    [HttpGet("student-options")]
    [RequirePermission(TrungTamPermissions.ReceivablesRead)]
    public async Task<IActionResult> GetStudentOptions([FromQuery] GetReceivableStudentOptionsQuery query, CancellationToken ct)
        => HandleResult(await mediator.Send(query, ct));

    [HttpGet("{id:guid}")]
    [RequirePermission(TrungTamPermissions.ReceivablesRead)]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetReceivableByIdQuery(id), ct));

    // Giao dịch thu chưa huỷ của khoản — đòi quyền Xem giao dịch thu riêng (Giáo vụ có thể không có).
    [HttpGet("{id:guid}/payments")]
    [RequirePermission(TrungTamPermissions.PaymentsRead)]
    public async Task<IActionResult> GetPayments(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new GetReceivablePaymentsQuery(id), ct));

    // "Tạo phiếu thu tháng" — tạo hàng loạt khoản phải thu của một tháng; chạy lại chỉ bổ sung khoản thiếu. Trả kết quả thân đáp ứng, không 201:
    // không có một tài nguyên đơn lẻ để trỏ Location.
    [HttpPost("monthly")]
    [RequirePermission(TrungTamPermissions.ReceivablesCreate)]
    public async Task<IActionResult> CreateMonthly([FromBody] CreateMonthlyReceivablesRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CreateMonthlyReceivablesCommand(body.Month, body.ClassId), ct));

    [HttpPut("{id:guid}")]
    [RequirePermission(TrungTamPermissions.ReceivablesUpdate)]
    public async Task<IActionResult> UpdateAmount(Guid id, [FromBody] UpdateReceivableAmountRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(
            new UpdateReceivableAmountCommand(id, body.Amount, body.Reason, body.Version),
            ct));

    [HttpDelete("{id:guid}")]
    [RequirePermission(TrungTamPermissions.ReceivablesDelete)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
        => HandleResult(await mediator.Send(new DeleteReceivableCommand(id), ct));

    // Ghi nhận thu tiền. 201: sinh ra một giao dịch; thân mang trạng thái mới của khoản và số còn nợ.
    [HttpPost("{id:guid}/payments")]
    [RequirePermission(TrungTamPermissions.PaymentsCreate)]
    public async Task<IActionResult> RecordPayment(Guid id, [FromBody] RecordPaymentRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(
            new RecordPaymentCommand(id, body.Amount, body.PaidDate, body.Source, body.Note),
            ct);

        return HandleCreated(result, result.IsSuccess ? $"/{ReceivablesRoute}/{id}/payments" : string.Empty);
    }

    // Đánh dấu đã thanh toán: thao tác riêng, quyền riêng; sinh MỘT giao dịch Điều chỉnh thủ công cho đúng phần còn lại.
    [HttpPost("{id:guid}/mark-paid")]
    [RequirePermission(TrungTamPermissions.ReceivablesMarkPaid)]
    public async Task<IActionResult> MarkPaid(Guid id, [FromBody] MarkReceivablePaidRequest body, CancellationToken ct)
    {
        var result = await mediator.Send(new MarkReceivablePaidCommand(id, body.Reason), ct);

        return HandleCreated(result, result.IsSuccess ? $"/{ReceivablesRoute}/{id}/payments" : string.Empty);
    }

    // Huỷ giao dịch thu (xoá mềm, bắt buộc lý do). POST .../cancel thay vì DELETE: thao tác mang thân (lý do).
    [HttpPost("{id:guid}/payments/{paymentId:guid}/cancel")]
    [RequirePermission(TrungTamPermissions.PaymentsDelete)]
    public async Task<IActionResult> CancelPayment(Guid id, Guid paymentId, [FromBody] CancelPaymentRequest body, CancellationToken ct)
        => HandleResult(await mediator.Send(new CancelPaymentCommand(id, paymentId, body.Reason), ct));
}

// Thân request trên dây. Mọi ô nullable: thân thiếu trường ra CORE.VALIDATION.REQUIRED dưới khoá của trường thay vì lỗi đọc thân. Không có trường
// tên trơn `class` (ADR-0167 quyết định 3): khoá của lớp trên dây là `classId`.
public sealed record CreateMonthlyReceivablesRequest(DateOnly? Month, Guid? ClassId);

public sealed record UpdateReceivableAmountRequest(decimal? Amount, string? Reason, string? Version);

public sealed record RecordPaymentRequest(decimal? Amount, DateOnly? PaidDate, string? Source, string? Note);

public sealed record MarkReceivablePaidRequest(string? Reason);

public sealed record CancelPaymentRequest(string? Reason);
