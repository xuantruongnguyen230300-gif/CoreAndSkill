using System.Text.RegularExpressions;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.InputSuppliers;

// Doanh nghiệp vật tư đầu vào — bảng nong_nghiep.input_supplier (spec/nong-nghiep/doanh-nghiep-vat-tu/business-rules.md §5): nhà cung cấp vật tư dùng làm ô chọn của
// thuốc, phân bón. KHÁC "doanh nghiệp" là đơn vị của Core (DNV §1). Không có thư viện mẫu nên Source luôn ENTERPRISE, LibraryKey luôn null (CatalogEntity).
public sealed partial class InputSupplier : CatalogEntity
{
    public const int AddressMaxLength = 300;
    public const int PhoneMaxLength = 20;
    public const int TaxCodeMaxLength = 20;

    public string? Address { get; private set; }

    public string? Phone { get; private set; }

    public string? TaxCode { get; private set; }

    private InputSupplier()
    {
        // EF Core cần ctor không tham số.
    }

    // Điện thoại chỉ gồm chữ số, dấu `+` và khoảng trắng (DNV-AC-02.8). Dùng chung với validator của lệnh để hai bên không lệch nhau.
    public static bool IsValidPhone(string? phone) => string.IsNullOrWhiteSpace(phone) || PhonePattern().IsMatch(phone.Trim());

    public static Result<InputSupplier> Create(string? code, string? name, string? address, string? phone, string? taxCode, bool isActive = true)
    {
        var entity = new InputSupplier();
        var applied = entity.Apply(code, name, address, phone, taxCode);
        if (applied.IsFailure)
            return Result.Failure<InputSupplier>(applied.Error!);

        entity.SetActive(isActive);
        return Result.Success(entity);
    }

    // Sửa mọi ô. Thất bại thì KHÔNG đổi gì.
    public Result Update(string? code, string? name, string? address, string? phone, string? taxCode, bool isActive)
    {
        var applied = Apply(code, name, address, phone, taxCode);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        return Result.Success();
    }

    private Result Apply(string? code, string? name, string? address, string? phone, string? taxCode)
    {
        if (!IsValidPhone(phone))
            return Result.Failure(CatalogDomainErrors.PhoneInvalid);

        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        Address = TextNormalizer.NormalizeOptional(address);
        Phone = TextNormalizer.NormalizeOptional(phone);
        TaxCode = TextNormalizer.NormalizeOptional(taxCode);
        return Result.Success();
    }

    [GeneratedRegex(@"^[0-9+ ]+$")]
    private static partial Regex PhonePattern();
}
