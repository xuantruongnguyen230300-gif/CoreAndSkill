using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;

// Địa chỉ trong yêu cầu GHI — chỉ mang mã (ADR-0178 quyết định 4; card administrative-units.md §3). Máy chủ điền tên từ danh mục.
// Command của tài nguyên có địa chỉ giữ ba field này (hay một AddressInput) và gọi AddressResolver ở handler.
public sealed record AddressInput(string ProvinceCode, string WardCode, string? AddressDetail);

// Địa chỉ ĐỌC ra — tên đã lưu lúc ghi, kèm `InCatalog` tính lúc đọc (ADR-0178 quyết định 4; DCH-AC-02.1).
public sealed record AddressDto(
    string ProvinceCode,
    string ProvinceName,
    string WardCode,
    string WardName,
    string? Detail,
    bool InCatalog);

public static class AddressErrors
{
    // BusinessRule 422 trên đúng trường (DCH-TB-01). Khoá fieldErrors PascalCase — docs/contracts/README.md §4 luật 4.
    public static readonly Error ProvinceNotFound = OnField(new Error(
        "NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND", "Tỉnh, thành phố không có trong danh mục.", ErrorType.BusinessRule), "ProvinceCode");

    public static readonly Error WardNotInProvince = OnField(new Error(
        "NONGNGHIEP.ADDRESS.WARD_NOT_IN_PROVINCE", "Xã, phường không thuộc tỉnh, thành phố đã chọn.", ErrorType.BusinessRule), "WardCode");

    private static Error OnField(Error error, string field)
        => error.WithFieldErrors(new Dictionary<string, IReadOnlyList<FieldError>>(StringComparer.Ordinal)
        {
            [field] = [new FieldError(error.Code, error.Params)],
        });
}

// Phép dựng địa chỉ từ yêu cầu: kiểm danh mục, điền tên. Hàm tĩnh thuần — không I/O, nên gọi từ handler thêm/sửa của mọi tài nguyên và test dễ.
public static class AddressResolver
{
    // `current` là địa chỉ ĐÃ LƯU của bản ghi khi SỬA, null khi THÊM.
    //
    // Khi sửa mà cặp (provinceCode, wardCode) trùng cặp đã lưu thì BỎ QUA phép kiểm danh mục và giữ nguyên tên đã lưu — bản ghi có xã đã bị bỏ khỏi
    // bản mới vẫn sửa được ô khác (ADR-0178 quyết định 4; DCH-AC-02.2). Chỉ `detail` lấy từ yêu cầu.
    public static Result<AdministrativeAddress> Resolve(
        AddressInput input,
        IAdministrativeUnitCatalog catalog,
        AdministrativeAddress? current = null)
    {
        ArgumentNullException.ThrowIfNull(input);
        ArgumentNullException.ThrowIfNull(catalog);

        var provinceCode = input.ProvinceCode?.Trim() ?? string.Empty;
        var wardCode = input.WardCode?.Trim() ?? string.Empty;

        if (current is not null
            && string.Equals(current.ProvinceCode, provinceCode, StringComparison.Ordinal)
            && string.Equals(current.WardCode, wardCode, StringComparison.Ordinal))
        {
            return AdministrativeAddress.Create(
                current.ProvinceCode, current.ProvinceName, current.WardCode, current.WardName, input.AddressDetail);
        }

        var province = catalog.FindProvince(provinceCode);
        if (province is null)
            return Result.Failure<AdministrativeAddress>(AddressErrors.ProvinceNotFound);

        var ward = catalog.FindWard(wardCode);
        if (ward is null || !string.Equals(ward.ProvinceCode, province.Code, StringComparison.Ordinal))
            return Result.Failure<AdministrativeAddress>(AddressErrors.WardNotInProvince);

        return AdministrativeAddress.Create(province.Code, province.Name, ward.Code, ward.Name, input.AddressDetail);
    }

    // `InCatalog`: xã còn trong danh mục hiện hành VÀ vẫn thuộc đúng tỉnh đã lưu.
    public static AddressDto ToDto(AdministrativeAddress address, IAdministrativeUnitCatalog catalog)
    {
        ArgumentNullException.ThrowIfNull(address);
        ArgumentNullException.ThrowIfNull(catalog);

        var ward = catalog.FindWard(address.WardCode);
        var inCatalog = ward is not null
            && string.Equals(ward.ProvinceCode, address.ProvinceCode, StringComparison.Ordinal);

        return new AddressDto(
            address.ProvinceCode, address.ProvinceName, address.WardCode, address.WardName, address.Detail, inCatalog);
    }
}

// Bộ rule nhập liệu của ba field địa chỉ — dùng ở validator lệnh Thêm, Sửa của tài nguyên có địa chỉ bắt buộc.
// Địa chỉ không bắt buộc của tài nguyên nào thì tài nguyên đó tự bỏ rule Required.
public static class AddressFieldRules
{
    public static void AddAddressRules<T>(
        this AbstractValidator<T> validator,
        Func<T, AddressInput> address)
    {
        ArgumentNullException.ThrowIfNull(validator);
        ArgumentNullException.ThrowIfNull(address);

        validator.RuleFor(x => address(x).ProvinceCode)
            .Must(code => !string.IsNullOrWhiteSpace(code)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(AdministrativeAddress.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("ProvinceCode");

        validator.RuleFor(x => address(x).WardCode)
            .Must(code => !string.IsNullOrWhiteSpace(code)).WithErrorCode(CommonErrors.Required.Code)
            .MaximumLength(AdministrativeAddress.CodeMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("WardCode");

        validator.RuleFor(x => address(x).AddressDetail)
            .MaximumLength(AdministrativeAddress.DetailMaxLength).WithErrorCode(CommonErrors.MaxLength.Code)
            .OverridePropertyName("AddressDetail");
    }
}
