using System.Security.Cryptography;

namespace CoreAndSkill.Modules.TrungTam.Domain.Receivables;

// Mã tham chiếu của khoản phải thu — HP-BR-10, ADR-0167: NGẪU NHIÊN, 8 ký tự, chữ HOA + số, không dấu, bỏ `0`, `O`, `1`, `I`, `L` (dễ nhầm
// khi đọc, khi gõ nội dung chuyển khoản). Bộ ký tự 31 ký tự (23 chữ + 8 số) cho ~8,5e11 mã. Duy nhất trong trung tâm do index
// ux_receivable_tenant_reference_code ép — kể cả dòng đã xoá mềm, nên mã không bao giờ được cấp lại. Sinh bằng bộ sinh số ngẫu nhiên
// mật mã để mã không đoán được từ mã trước.
public static class ReceivableReferenceCode
{
    public const int Length = 8;

    // A–Z trừ I, L, O; chữ số 2–9.
    public const string Alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

    public static string Generate()
        => string.Create(Length, 0, static (span, _) =>
        {
            for (var i = 0; i < span.Length; i++)
                span[i] = Alphabet[RandomNumberGenerator.GetInt32(Alphabet.Length)];
        });

    public static bool IsValid(string? code)
        => code is { Length: Length } && code.All(c => Alphabet.Contains(c, StringComparison.Ordinal));
}
