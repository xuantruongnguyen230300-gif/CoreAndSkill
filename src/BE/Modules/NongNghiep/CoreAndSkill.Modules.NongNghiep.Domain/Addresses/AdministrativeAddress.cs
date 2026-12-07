using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Addresses;

// Địa chỉ hành chính hai cấp của một bản ghi (ADR-0178 quyết định 4; DCH-BR-03, DCH-BR-04) — năm cột trong bảng chủ, ánh xạ ComplexProperty:
// province_code, province_name, ward_code, ward_name, address_detail. Lưu CẢ mã lẫn TÊN lúc ghi để danh mục hành chính đổi không làm sai địa chỉ cũ.
// Việc tra danh mục (tỉnh có không, xã có thuộc tỉnh không) là của Application — Domain không biết danh mục; factory chỉ giữ bất biến "đủ bốn giá trị".
// Bảng có hai địa chỉ thì thêm tiền tố cột ở cấu hình EF — hôm nay spec không có ca đó.
public sealed record AdministrativeAddress
{
    public const int CodeMaxLength = 10;
    public const int NameMaxLength = 100;
    public const int DetailMaxLength = 200;

    public string ProvinceCode { get; private init; } = string.Empty;

    public string ProvinceName { get; private init; } = string.Empty;

    public string WardCode { get; private init; } = string.Empty;

    public string WardName { get; private init; } = string.Empty;

    public string? Detail { get; private init; }

    private AdministrativeAddress()
    {
        // EF Core cần ctor không tham số.
    }

    // `detail`: cắt khoảng trắng hai đầu, rỗng thì null (DCH-BR-03).
    public static Result<AdministrativeAddress> Create(
        string? provinceCode, string? provinceName, string? wardCode, string? wardName, string? detail)
    {
        var pc = provinceCode?.Trim();
        var pn = provinceName?.Trim();
        var wc = wardCode?.Trim();
        var wn = wardName?.Trim();

        if (string.IsNullOrEmpty(pc) || string.IsNullOrEmpty(pn))
            return Result.Failure<AdministrativeAddress>(AddressDomainErrors.ProvinceRequired);

        if (string.IsNullOrEmpty(wc) || string.IsNullOrEmpty(wn))
            return Result.Failure<AdministrativeAddress>(AddressDomainErrors.WardRequired);

        return Result.Success(new AdministrativeAddress
        {
            ProvinceCode = pc,
            ProvinceName = pn,
            WardCode = wc,
            WardName = wn,
            Detail = TextNormalizer.NormalizeOptional(detail),
        });
    }
}

public static class AddressDomainErrors
{
    // BusinessRule như CatalogDomainErrors — người dùng gặp lỗi tương ứng ở validator hoặc ở AddressErrors của Application.
    public static readonly Error ProvinceRequired = new(
        "NONGNGHIEP.ADDRESS.PROVINCE_REQUIRED", "Tỉnh, thành phố bắt buộc.", ErrorType.BusinessRule);

    public static readonly Error WardRequired = new(
        "NONGNGHIEP.ADDRESS.WARD_REQUIRED", "Xã, phường bắt buộc.", ErrorType.BusinessRule);
}
