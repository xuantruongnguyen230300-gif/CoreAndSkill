namespace CoreAndSkill.Modules.TrungTam.Domain.Receivables;

// Nguồn của giao dịch thu — HP-BR-07 (spec/trung-tam-day-them/hoc-phi/business-rules.md). Mã trên dây và trong cột `source` là chuỗi ở
// PaymentSourceCodes; enum chỉ sống trong code. Ở bản đầu người dùng chỉ ghi tay Cash và BankTransfer; Adjustment chỉ do lệnh Đánh dấu đã
// thanh toán sinh ra (HP-BR-06). BankTransfer có dữ liệu gốc từ ngân hàng 📐 — cột chừa sẵn, chưa thi công.
public enum PaymentSource
{
    Cash,
    BankTransfer,
    Adjustment,
}

// Nguồn DUY NHẤT của ánh xạ enum ↔ mã chuỗi. Mã khớp ràng buộc ck_payment_source của bảng trung_tam.payment.
public static class PaymentSourceCodes
{
    public const string Cash = "cash";
    public const string BankTransfer = "bank_transfer";
    public const string Adjustment = "adjustment";

    public static string ToCode(PaymentSource source) => source switch
    {
        PaymentSource.Cash => Cash,
        PaymentSource.BankTransfer => BankTransfer,
        PaymentSource.Adjustment => Adjustment,
    };

    public static bool TryParse(string? code, out PaymentSource source)
    {
        switch (code)
        {
            case Cash: source = PaymentSource.Cash; return true;
            case BankTransfer: source = PaymentSource.BankTransfer; return true;
            case Adjustment: source = PaymentSource.Adjustment; return true;
            default: source = default; return false;
        }
    }
}
