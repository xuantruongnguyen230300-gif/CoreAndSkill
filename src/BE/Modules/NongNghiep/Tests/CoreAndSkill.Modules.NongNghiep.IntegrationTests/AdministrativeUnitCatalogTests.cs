using System.Globalization;
using System.Text.RegularExpressions;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// ADR-0178 quyết định 11: nạp tệp đơn vị hành chính THẬT, khẳng định các bất biến của quyết định 2 và đếm số tỉnh bằng giá trị DCH-AC-01.1 chốt (34).
// Cộng từng bất biến của phép kiểm lúc nạp trên tệp dựng riêng (sai thì NÉM, không nạp nửa chừng). Không cần Docker.
public sealed partial class AdministrativeUnitCatalogTests
{
    private static readonly AdministrativeUnitCatalog Real = new();

    [Fact]
    public void TheRealFile_HasThirtyFourProvinces_AsDchAc011Decides()
    {
        Real.GetProvinces().Count.ShouldBe(34);
    }

    [Fact]
    public void TheRealFile_CarriesVersionAndSource_AndEveryCodeAndNameIsNonEmpty()
    {
        Real.Version.ShouldMatch(@"^\d{4}-\d{2}-\d{2}$");
        Real.Source.ShouldNotBeNullOrWhiteSpace();

        foreach (var province in Real.GetProvinces())
        {
            province.Code.ShouldMatch(@"^\d{2}$", "mã tỉnh giữ số 0 đầu, hai chữ số");
            province.Name.ShouldNotBeNullOrWhiteSpace();
            Real.GetWards(province.Code).ShouldNotBeNull().ShouldNotBeEmpty($"tỉnh {province.Code} có xã");
        }
    }

    [Fact]
    public void TheRealFile_HasUniqueWardCodesOverTheWholeFile_EachWardInExactlyOneProvince()
    {
        var all = Real.GetProvinces().SelectMany(p => Real.GetWards(p.Code)!).ToList();

        all.Count.ShouldBeGreaterThan(3000, "T6: bộ đếm phải thấy dữ liệu thật, không xanh trên tập rỗng");
        all.Select(w => w.Code).Distinct().Count().ShouldBe(all.Count);
        all.ShouldAllBe(w => WardCode().IsMatch(w.Code));

        foreach (var ward in all)
        {
            Real.FindWard(ward.Code).ShouldNotBeNull().ProvinceCode.ShouldBe(
                Real.GetProvinces().Single(p => Real.GetWards(p.Code)!.Any(w => w.Code == ward.Code)).Code);
        }
    }

    [GeneratedRegex(@"^\d{5}$")]
    private static partial Regex WardCode();

    [Fact]
    public void TheSpecExample_TayNinhAndPhuocLy_IsInTheFile()
    {
        // DCH-AC-01.3: chọn Tỉnh `Tây Ninh` thì có `Xã Phước Lý`.
        var tayNinh = Real.GetProvinces().Single(p => p.Name == "Tỉnh Tây Ninh");
        Real.GetWards(tayNinh.Code)!.ShouldContain(w => w.Name == "Xã Phước Lý");
    }

    [Fact]
    public void Provinces_AreSortedByNameWithViVnComparison_ThenByCode()
    {
        var comparer = StringComparer.Create(CultureInfo.GetCultureInfo("vi-VN"), ignoreCase: false);
        var names = Real.GetProvinces().Select(p => p.Name).ToList();

        names.ShouldBe(names.Order(comparer).ToList());
    }

    [Fact]
    public void Wards_AreSortedByNameWithViVnComparison_InEveryProvince()
    {
        var comparer = StringComparer.Create(CultureInfo.GetCultureInfo("vi-VN"), ignoreCase: false);

        foreach (var province in Real.GetProvinces())
        {
            var names = Real.GetWards(province.Code)!.Select(w => w.Name).ToList();
            names.ShouldBe(names.Order(comparer).ToList(), province.Name);
        }
    }

    [Fact]
    public void Lookups_ReturnNull_ForUnknownCodes_AndTheLeadingZeroIsKept()
    {
        Real.FindProvince("99").ShouldBeNull();
        Real.FindProvince("1").ShouldBeNull("mã giữ số 0 đầu: `1` không phải `01`");
        Real.FindProvince("01").ShouldNotBeNull();
        Real.GetWards("99").ShouldBeNull();
        Real.FindWard("00000").ShouldBeNull();
    }

    // ---- Phép kiểm lúc nạp: sai thì ném -----------------------------------------------------------------------------------------------

    private const string Header = "\"version\": \"2025-07-01\", \"source\": \"thử\"";

    private static AdministrativeUnitCatalog From(string provinces) => AdministrativeUnitCatalog.FromJson($"{{ {Header}, \"provinces\": [ {provinces} ] }}");

    private static string Province(string code, string name, params string[] wards) => $"{{ \"code\": \"{code}\", \"name\": \"{name}\", \"wards\": [ {string.Join(", ", wards)} ] }}";

    private static string Ward(string code, string name) => $"{{ \"code\": \"{code}\", \"name\": \"{name}\" }}";

    [Fact]
    public void AValidSmallFile_Loads_AndSortsViVn()
    {
        var catalog = From(Province("02", "Tỉnh Z", Ward("00002", "Xã B"), Ward("00001", "Xã Ă")) + "," + Province("01", "Tỉnh A", Ward("00003", "Xã C")));

        catalog.GetProvinces().Select(p => p.Code).ShouldBe(["01", "02"]);
        catalog.GetWards("02")!.Select(w => w.Code).ShouldBe(["00001", "00002"], "theo vi-VN: A < Ă < B, nên Xã Ă đứng trước Xã B");
    }

    [Fact]
    public void ADuplicateProvinceCode_Throws()
        => Should.Throw<InvalidOperationException>(() => From(Province("01", "Tỉnh A") + "," + Province("01", "Tỉnh B")).GetProvinces())
            .Message.ShouldContain("duplicate province code");

    [Fact]
    public void ADuplicateWardCode_AcrossProvinces_Throws()
        => Should.Throw<InvalidOperationException>(() => From(
                Province("01", "Tỉnh A", Ward("00001", "Xã A")) + "," + Province("02", "Tỉnh B", Ward("00001", "Xã B"))).GetProvinces())
            .Message.ShouldContain("00001");

    [Fact]
    public void AnEmptyName_Throws()
        => Should.Throw<InvalidOperationException>(() => From(Province("01", " ")).GetProvinces());

    [Fact]
    public void AnEmptyWardName_Throws()
        => Should.Throw<InvalidOperationException>(() => From(Province("01", "Tỉnh A", Ward("00001", ""))).GetProvinces());

    [Fact]
    public void AProvinceWithoutWardsArray_Throws()
        => Should.Throw<InvalidOperationException>(() => AdministrativeUnitCatalog.FromJson(
            $"{{ {Header}, \"provinces\": [ {{ \"code\": \"01\", \"name\": \"Tỉnh A\" }} ] }}").GetProvinces());

    [Fact]
    public void AMissingVersion_Throws()
        => Should.Throw<InvalidOperationException>(() => AdministrativeUnitCatalog.FromJson("{ \"source\": \"x\", \"provinces\": [] }").GetProvinces());

    [Fact]
    public void ABrokenFile_KeepsThrowing_NeverLoadsHalf()
    {
        var catalog = From(Province("01", "Tỉnh A") + "," + Province("01", "Tỉnh B"));

        Should.Throw<InvalidOperationException>(() => catalog.GetProvinces());
        Should.Throw<InvalidOperationException>(() => catalog.FindProvince("01"));
    }
}
