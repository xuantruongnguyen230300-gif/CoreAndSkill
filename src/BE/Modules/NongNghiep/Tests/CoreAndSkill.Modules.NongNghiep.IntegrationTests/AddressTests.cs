using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData;
using FluentValidation;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// ADR-0178 quyết định 4, 11 — ca địa chỉ: xã khác tỉnh bị từ chối; sửa giữ cặp mã cũ của xã đã bỏ vẫn lưu được; đọc ra mang `inCatalog`. Không cần Docker.
public sealed class AddressTests
{
    private static readonly AdministrativeUnitCatalog Real = new();

    // Danh mục hôm nay: có xã Phước Lý (28165) của Tây Ninh (80) — dùng chính tệp thật để chống test lệch dữ liệu.
    private const string TayNinh = "80";
    private const string PhuocLy = "28165";

    private static AdministrativeUnitCatalog Small(params (string Province, string Name, (string Code, string Name)[] Wards)[] data)
    {
        var provinces = string.Join(", ", data.Select(p =>
            $"{{ \"code\": \"{p.Province}\", \"name\": \"{p.Name}\", \"wards\": [ {string.Join(", ", p.Wards.Select(w => $"{{ \"code\": \"{w.Code}\", \"name\": \"{w.Name}\" }}"))} ] }}"));
        return AdministrativeUnitCatalog.FromJson($"{{ \"version\": \"2026-01-01\", \"source\": \"thử\", \"provinces\": [ {provinces} ] }}");
    }

    [Fact]
    public void Resolve_OnAdd_FillsBothNamesFromTheCatalog()
    {
        var result = AddressResolver.Resolve(new AddressInput(TayNinh, PhuocLy, "  Ấp Trong  "), Real);

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        result.Value.ProvinceCode.ShouldBe(TayNinh);
        result.Value.ProvinceName.ShouldBe("Tỉnh Tây Ninh");
        result.Value.WardCode.ShouldBe(PhuocLy);
        result.Value.WardName.ShouldBe("Xã Phước Lý");
        result.Value.Detail.ShouldBe("Ấp Trong", "cắt khoảng trắng hai đầu");
    }

    [Fact]
    public void Resolve_BlankDetail_IsStoredAsNull()
        => AddressResolver.Resolve(new AddressInput(TayNinh, PhuocLy, "   "), Real).Value.Detail.ShouldBeNull();

    [Fact]
    public void Resolve_UnknownProvince_IsRejected_OnTheProvinceCodeField_422()
    {
        var result = AddressResolver.Resolve(new AddressInput("99", PhuocLy, null), Real);

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe("NONGNGHIEP.ADDRESS.PROVINCE_NOT_FOUND");
        result.Error.Type.ShouldBe(ErrorType.BusinessRule);
        result.Error.FieldErrors.Keys.ShouldBe(["ProvinceCode"]);
    }

    [Fact]
    public void Resolve_AWardOfAnotherProvince_IsRejected_OnTheWardCodeField_DchAc017()
    {
        var hanoi = Real.GetProvinces().Single(p => p.Name == "Thành phố Hà Nội");
        var result = AddressResolver.Resolve(new AddressInput(hanoi.Code, PhuocLy, null), Real);

        result.Error!.Code.ShouldBe("NONGNGHIEP.ADDRESS.WARD_NOT_IN_PROVINCE");
        result.Error.Type.ShouldBe(ErrorType.BusinessRule);
        result.Error.FieldErrors.Keys.ShouldBe(["WardCode"]);
    }

    [Fact]
    public void Resolve_AnUnknownWard_IsRejected_AsNotInTheProvince()
        => AddressResolver.Resolve(new AddressInput(TayNinh, "99999", null), Real).Error!.Code.ShouldBe("NONGNGHIEP.ADDRESS.WARD_NOT_IN_PROVINCE");

    // ---- DCH-AC-02.2 / 02.3: bản ghi có xã đã bị bỏ khỏi danh mục -------------------------------------------------------------------

    private static AdministrativeAddress StoredWithRemovedWard()
        => AdministrativeAddress.Create("80", "Tỉnh Tây Ninh", "11111", "Xã Đã Bỏ", "Ấp Cũ").Value;

    [Fact]
    public void Resolve_OnUpdate_SamePairAsStored_SkipsTheCatalogCheck_AndKeepsTheStoredNames()
    {
        // Danh mục hiện hành KHÔNG còn xã 11111.
        var catalog = Small(("80", "Tỉnh Tây Ninh Mới", [("28165", "Xã Phước Lý")]));

        var result = AddressResolver.Resolve(new AddressInput("80", "11111", "Ấp Mới"), catalog, StoredWithRemovedWard());

        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
        result.Value.ProvinceName.ShouldBe("Tỉnh Tây Ninh", "giữ tên ĐÃ LƯU, không lấy tên mới của danh mục");
        result.Value.WardName.ShouldBe("Xã Đã Bỏ");
        result.Value.Detail.ShouldBe("Ấp Mới", "chỉ `detail` lấy từ yêu cầu");
    }

    [Fact]
    public void Resolve_OnUpdate_ChangingToAWardOfAnotherProvince_IsRejected_DchAc023()
    {
        var catalog = Small(
            ("80", "Tỉnh Tây Ninh", [("28165", "Xã Phước Lý")]),
            ("01", "Thành phố Hà Nội", [("00004", "Phường Ba Đình")]));

        var result = AddressResolver.Resolve(new AddressInput("80", "00004", null), catalog, StoredWithRemovedWard());

        result.Error!.Code.ShouldBe("NONGNGHIEP.ADDRESS.WARD_NOT_IN_PROVINCE");
    }

    [Fact]
    public void Resolve_OnUpdate_ADifferentButValidPair_UsesTheCatalogNames()
    {
        var catalog = Small(("80", "Tỉnh Tây Ninh", [("28165", "Xã Phước Lý")]));

        var result = AddressResolver.Resolve(new AddressInput("80", "28165", null), catalog, StoredWithRemovedWard());

        result.Value.WardName.ShouldBe("Xã Phước Lý");
    }

    [Fact]
    public void ToDto_InCatalog_IsTrueForALiveWard_AndFalseForARemovedOne()
    {
        var catalog = Small(("80", "Tỉnh Tây Ninh", [("28165", "Xã Phước Lý")]));

        var live = AdministrativeAddress.Create("80", "Tỉnh Tây Ninh", "28165", "Xã Phước Lý", null).Value;
        AddressResolver.ToDto(live, catalog).InCatalog.ShouldBeTrue();

        var removed = AddressResolver.ToDto(StoredWithRemovedWard(), catalog);
        removed.InCatalog.ShouldBeFalse();
        removed.WardName.ShouldBe("Xã Đã Bỏ", "tên đã lưu vẫn hiện");
    }

    [Fact]
    public void ToDto_InCatalog_IsFalse_WhenTheWardMovedToAnotherProvince()
    {
        var catalog = Small(("01", "Thành phố Hà Nội", [("28165", "Xã Phước Lý")]), ("80", "Tỉnh Tây Ninh", []));

        var stored = AdministrativeAddress.Create("80", "Tỉnh Tây Ninh", "28165", "Xã Phước Lý", null).Value;

        AddressResolver.ToDto(stored, catalog).InCatalog.ShouldBeFalse();
    }

    // ---- Value object -------------------------------------------------------------------------------------------------------------------

    [Theory]
    [InlineData(null, "n", "w", "n", "NONGNGHIEP.ADDRESS.PROVINCE_REQUIRED")]
    [InlineData("p", " ", "w", "n", "NONGNGHIEP.ADDRESS.PROVINCE_REQUIRED")]
    [InlineData("p", "n", "", "n", "NONGNGHIEP.ADDRESS.WARD_REQUIRED")]
    [InlineData("p", "n", "w", null, "NONGNGHIEP.ADDRESS.WARD_REQUIRED")]
    public void TheAddress_NeedsAllFourValues(string? pc, string? pn, string? wc, string? wn, string expectedCode)
        => AdministrativeAddress.Create(pc, pn, wc, wn, null).Error!.Code.ShouldBe(expectedCode);

    // ---- Bộ rule nhập liệu (khoá fieldErrors PascalCase) ----------------------------------------------------------------------------

    private sealed record CreateWithAddress(string Name, AddressInput Address);

    private sealed class CreateWithAddressValidator : AbstractValidator<CreateWithAddress>
    {
        public CreateWithAddressValidator() => this.AddAddressRules(x => x.Address);
    }

    [Fact]
    public void AddressRules_RequireProvinceAndWard_UnderPascalCaseKeys_WithTheCoreErrorCodes()
    {
        var result = new CreateWithAddressValidator().Validate(new CreateWithAddress("x", new AddressInput("", " ", null)));

        result.Errors.Select(e => (e.PropertyName, e.ErrorCode)).Order().ShouldBe(
            [("ProvinceCode", CommonErrors.Required.Code), ("WardCode", CommonErrors.Required.Code)]);
    }

    [Fact]
    public void AddressRules_CapTheLengths_ProvinceWardTenAndDetailTwoHundred()
    {
        var result = new CreateWithAddressValidator().Validate(
            new CreateWithAddress("x", new AddressInput(new string('1', 11), new string('2', 11), new string('d', 201))));

        result.Errors.Select(e => (e.PropertyName, e.ErrorCode)).Order().ShouldBe(
        [
            ("AddressDetail", CommonErrors.MaxLength.Code),
            ("ProvinceCode", CommonErrors.MaxLength.Code),
            ("WardCode", CommonErrors.MaxLength.Code),
        ]);
    }

    [Fact]
    public void AddressRules_AcceptAValidAddress()
        => new CreateWithAddressValidator().Validate(new CreateWithAddress("x", new AddressInput(TayNinh, PhuocLy, "Ấp Trong"))).IsValid.ShouldBeTrue();
}
