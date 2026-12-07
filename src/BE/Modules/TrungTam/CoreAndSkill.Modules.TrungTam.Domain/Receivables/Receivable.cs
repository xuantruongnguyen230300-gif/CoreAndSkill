using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Receivables;

// Khoản phải thu — bảng trung_tam.receivable (spec/trung-tam-day-them/hoc-phi/business-rules.md §5): số tiền MỘT ghi danh phải đóng cho MỘT
// tháng. Dữ liệu của một trung tâm (ITenantScoped); xoá mềm qua BaseEntity. Không có cột trạng thái: trạng thái SUY RA từ Amount và tổng
// các giao dịch thu chưa huỷ (HP-BR-05) — việc tính đó, và mọi luật cần đọc bảng khác, là của handler (ReceivableRules).
//
// Entity chỉ giữ bất biến của CHÍNH nó: tháng là ngày đầu tháng, số tiền nguyên đồng không âm (CH-BR-01), mã tham chiếu đúng định dạng,
// sửa số tiền phải có lý do (HP-BR-04). Ghi danh và tháng KHÔNG đổi sau khi tạo; mã tham chiếu cũng không đổi (HP-BR-10). Số phải thu là
// ẢNH CHỤP mức học phí lúc tạo (HP-BR-02) — không join lại class_fee.
public sealed class Receivable : BaseEntity, ITenantScoped
{
    // numeric(18,0): trần của cột.
    public const decimal MaxAmount = 999_999_999_999_999_999m;

    public const int ReferenceCodeMaxLength = 30;

    public Guid TenantId { get; init; }

    public Guid EnrollmentId { get; private set; }

    // Ngày ĐẦU tháng học phí (ck_receivable_month_first_day).
    public DateOnly BillingMonth { get; private set; }

    // Số phải thu, đồng, số nguyên, >= 0 (ck_receivable_amount).
    public decimal Amount { get; private set; }

    public string ReferenceCode { get; private set; } = string.Empty;

    // Lý do của lần sửa số phải thu gần nhất; lịch sử đầy đủ ở nhật ký hoạt động của Core (HP-BR-14).
    public string? Note { get; private set; }

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi. Mọi lệnh ghi tiền của khoản
    // (ghi nhận, đánh dấu, huỷ giao dịch, sửa số tiền, xoá) đều chạm dòng này để hai lượt đồng thời không cùng vượt số còn lại.
    public uint Version { get; private set; }

    private Receivable()
    {
        // EF Core cần ctor không tham số.
    }

    public static bool IsValidAmount(decimal amount) => amount >= 0 && amount <= MaxAmount && amount == decimal.Truncate(amount);

    public static Result<Receivable> Create(Guid enrollmentId, DateOnly billingMonth, decimal amount, string referenceCode)
    {
        if (billingMonth.Day != 1)
            return Result.Failure<Receivable>(ReceivableDomainErrors.BillingMonthInvalid);

        if (!IsValidAmount(amount))
            return Result.Failure<Receivable>(ReceivableDomainErrors.AmountInvalid);

        if (!ReceivableReferenceCode.IsValid(referenceCode))
            return Result.Failure<Receivable>(ReceivableDomainErrors.ReferenceCodeInvalid);

        return Result.Success(new Receivable
        {
            EnrollmentId = enrollmentId,
            BillingMonth = billingMonth,
            Amount = amount,
            ReferenceCode = referenceCode,
        });
    }

    // Sửa số phải thu của RIÊNG khoản này (HP-BR-04): bắt buộc lý do. Việc "không thấp hơn tổng đã thu" cần đọc bảng payment nên là của handler.
    public Result SetAmount(decimal amount, string? reason)
    {
        if (!IsValidAmount(amount))
            return Result.Failure(ReceivableDomainErrors.AmountInvalid);

        var normalizedReason = TextNormalizer.NormalizeOptional(reason);
        if (normalizedReason is null)
            return Result.Failure(ReceivableDomainErrors.ReasonRequired);

        Amount = amount;
        Note = normalizedReason;
        return Result.Success();
    }

    // Xoá mềm (khoản tạo nhầm) — việc chặn "đã có giao dịch" (HP-BR-12) là của handler, vì cần đọc bảng khác. Mã tham chiếu không được cấp
    // lại: index unique không có mệnh đề lọc xoá mềm.
    public void Remove() => IsDeleted = true;
}
