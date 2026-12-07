namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Miền giá trị CỐ ĐỊNH của các ô chọn trong danh mục nuôi trồng (NNT-BR-01, NNT-BR-02, LCT-BR-03, SPN-BR-02, GCT-BR-02) — mã ASCII trên dây và trong database;
// nhãn tiếng Việt là việc của FE (docs/wiki-core/be/16-i18n-va-ma-loi.md). Một chỗ khai để entity, validator và tệp nhập dùng chung.
//
// Máy chủ cũng NHẬN nhãn tiếng Việt (tấn, m², Trồng trọt…) và chuẩn hoá về mã — để cột đơn vị của tệp nhập gõ bằng chữ như nhìn thấy. So khớp bằng cách gập dấu
// và hoa thường (TextFolding): không cần liệt kê nhãn có dấu trong mã.
public static class CatalogUnits
{
    // Lĩnh vực — bản đầu chỉ Trồng trọt (P1-Q05).
    public const string FieldCrop = "CROP";

    public const int FieldMaxLength = 20;

    public const int UnitMaxLength = 20;

    // Đơn vị sản lượng và đơn vị tính (kg, tạ, tấn, yến).
    public static readonly IReadOnlyList<string> YieldUnits = ["kg", "ta", "tan", "yen"];

    // Đơn vị cơ sở (cây, công, gốc, ha, m²).
    public static readonly IReadOnlyList<string> BaseUnits = ["cay", "cong", "goc", "ha", "m2"];

    public static bool TryNormalizeYieldUnit(string? input, out string code) => TryNormalize(input, YieldUnits, out code);

    public static bool TryNormalizeBaseUnit(string? input, out string code) => TryNormalize(input, BaseUnits, out code);

    // Nhận mã `CROP` hay nhãn đã gập dấu `trong trot`.
    public static bool TryNormalizeField(string? input, out string code)
    {
        var folded = Fold(input);
        if (folded is "crop" or "trong trot")
        {
            code = FieldCrop;
            return true;
        }

        code = string.Empty;
        return false;
    }

    private static bool TryNormalize(string? input, IReadOnlyList<string> allowed, out string code)
    {
        var folded = Fold(input).Replace(" ", string.Empty, StringComparison.Ordinal);
        foreach (var candidate in allowed)
        {
            if (string.Equals(candidate, folded, StringComparison.Ordinal))
            {
                code = candidate;
                return true;
            }
        }

        code = string.Empty;
        return false;
    }

    // `m²` (ký tự mũ hai) và `m2` cùng về `m2`.
    private static string Fold(string? input) => TextFolding.Fold(input?.Trim()).Replace('²', '2');
}
