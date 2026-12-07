using System.Text.Json;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Tệp thư viện mẫu THẬT của bốn danh mục nuôi trồng (ADR-0178 quyết định 11): nạp qua DI của host, mọi `…Key` trỏ tới bản có thật, đủ số bản theo mục 8 của spec,
// khoá ổn định đúng khuôn, và đúng số trường của lệnh *Thêm* — bản mẫu hỏng làm test đỏ, không đợi tới lần sao chép đầu tiên (bản sao chép toàn bộ đã nằm ở
// CropSpeciesEndpointsTests, AgriProductEndpointsTests). Cần Docker daemon (host thật để lấy ILibraryResource thật).
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class NuoiTrongLibraryFilesTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>
{
    private ISampleLibrary Library => fixture.Host.Services.GetRequiredService<ISampleLibrary>();

    private List<ILibraryResource> Resources(IServiceScope scope) => [.. scope.ServiceProvider.GetServices<ILibraryResource>()];

    [Fact]
    public void TheFourFiles_HaveTheCountsOfTheSpec_Section8()
    {
        Library.GetItems(LibraryResourceKeys.CropGroups).Count.ShouldBe(2, "NNT §8: hai nhóm");
        Library.GetItems(LibraryResourceKeys.CropSpecies).Count.ShouldBe(15, "LCT §8: mười lăm loài");
        Library.GetItems(LibraryResourceKeys.AgriProducts).Count.ShouldBe(15, "SPN §8: mười lăm sản phẩm");
        Library.GetItems(LibraryResourceKeys.CropVarieties).ShouldBeEmpty("GCT §8: thư viện rỗng ở bản đầu");
        foreach (var key in new[] { LibraryResourceKeys.CropGroups, LibraryResourceKeys.CropSpecies, LibraryResourceKeys.AgriProducts, LibraryResourceKeys.CropVarieties })
            Library.GetVersion(key).ShouldBe("2026-11-28", key);
    }

    [Fact]
    public void EveryParentKey_PointsAtARealTemplate_ThroughTheRegisteredResources()
    {
        using var scope = fixture.Host.Services.CreateScope();

        SampleLibraryIntegrity.Validate(Library, Resources(scope)).ShouldBeEmpty();
    }

    [Fact]
    public void EveryNuoiTrongResource_IsRegistered_WithItsParentFields_AndHasAFile()
    {
        using var scope = fixture.Host.Services.CreateScope();
        var resources = Resources(scope).ToDictionary(r => r.ResourceKey);

        foreach (var key in new[] { LibraryResourceKeys.CropGroups, LibraryResourceKeys.CropSpecies, LibraryResourceKeys.AgriProducts, LibraryResourceKeys.CropVarieties })
            resources.ShouldContainKey(key);

        resources[LibraryResourceKeys.CropGroups].ParentKeyFields.ShouldBeEmpty("nhóm là gốc");
        resources[LibraryResourceKeys.CropSpecies].ParentKeyFields.ShouldBe(new Dictionary<string, string> { ["cropGroupKey"] = "crop-groups" });
        resources[LibraryResourceKeys.AgriProducts].ParentKeyFields.ShouldBe(new Dictionary<string, string> { ["cropSpeciesKey"] = "crop-species" });
        resources[LibraryResourceKeys.CropVarieties].ParentKeyFields.ShouldBe(new Dictionary<string, string> { ["cropSpeciesKey"] = "crop-species" });
    }

    [Fact]
    public void TheKeys_AreStable_Unique_AndFollowTheSpecNaming()
    {
        Library.GetItems(LibraryResourceKeys.CropGroups).Select(i => i.Key).ShouldBe(["crop-group.tt01.02", "crop-group.tt01.04"]);

        var species = Library.GetItems(LibraryResourceKeys.CropSpecies);
        species.ShouldAllBe(i => i.Key == $"crop-species.{i.Code}", "khoá loài = crop-species.<mã>");
        species.Select(i => i.Key).Distinct().Count().ShouldBe(15);

        var products = Library.GetItems(LibraryResourceKeys.AgriProducts);
        products.ShouldAllBe(i => i.Key == $"agri-product.{i.Code.ToLowerInvariant()}", "khoá sản phẩm = agri-product.<mã viết thường>");
        products.Select(i => i.Code).ShouldContain("TT00070-01", "mã sản phẩm không suy ra từ mã loài");
    }

    [Fact]
    public void EveryTemplateCarriesTheFieldsOfTheAddCommand_AndNothingElse()
    {
        var allowedGroup = new[] { "key", "code", "name", "field", "yieldUnit", "baseUnit", "description" };
        var allowedSpecies = new[]
        {
            "key", "code", "name", "scientificName", "cropGroupKey", "yieldUnit", "baseUnit", "growthDays", "harvestDays", "restDays", "citation", "description",
        };
        var allowedProduct = new[] { "key", "code", "name", "unit", "cropSpeciesKey" };

        AssertFields(LibraryResourceKeys.CropGroups, allowedGroup);
        AssertFields(LibraryResourceKeys.CropSpecies, allowedSpecies);
        AssertFields(LibraryResourceKeys.AgriProducts, allowedProduct);
    }

    private void AssertFields(string resourceKey, string[] allowed)
    {
        foreach (var item in Library.GetItems(resourceKey))
        {
            var names = item.Data.EnumerateObject().Select(p => p.Name).ToList();
            names.Except(allowed).ShouldBeEmpty($"{resourceKey}/{item.Key} mang trường ngoài lệnh Thêm");
        }
    }

    [Fact]
    public void TheSpeciesTemplates_HaveAScientificNameAndTheDefaultUnitsOfTheSpec()
    {
        foreach (var item in Library.GetItems(LibraryResourceKeys.CropSpecies))
        {
            item.GetString("scientificName").ShouldNotBeNullOrWhiteSpace(item.Key);
            item.GetString("yieldUnit").ShouldBe("tan", "P1-Q32: tấn như thấy ở nguồn");
            item.GetString("baseUnit").ShouldBe("ha");
            item.GetString("cropGroupKey").ShouldBeOneOf("crop-group.tt01.02", "crop-group.tt01.04");
        }

        Library.GetItems(LibraryResourceKeys.CropSpecies).Single(i => i.Code == "00052").GetString("cropGroupKey")
            .ShouldBe("crop-group.tt01.04", "Khoai lang thuộc nhóm Cây củ");
    }

    [Fact]
    public void EveryProductTemplate_PointsAtASpeciesTemplate_AndUsesKg()
    {
        var speciesKeys = Library.GetItems(LibraryResourceKeys.CropSpecies).Select(i => i.Key).ToHashSet();

        foreach (var item in Library.GetItems(LibraryResourceKeys.AgriProducts))
        {
            speciesKeys.ShouldContain(item.GetString("cropSpeciesKey")!, item.Key);
            item.GetString("unit").ShouldBe("kg", "nguồn: mọi sản phẩm đơn vị kg");
        }

        Library.GetItems(LibraryResourceKeys.AgriProducts).Select(i => i.GetString("cropSpeciesKey")).Distinct().Count()
            .ShouldBe(15, "mười lăm sản phẩm trên mười lăm loài khác nhau");
    }

    [Fact]
    public void TheCodesOfTheSpeciesAndProducts_AreUniqueInTheirOwnFile_CaseInsensitively()
    {
        foreach (var key in new[] { LibraryResourceKeys.CropGroups, LibraryResourceKeys.CropSpecies, LibraryResourceKeys.AgriProducts })
        {
            var codes = Library.GetItems(key).Select(i => i.Code.ToUpperInvariant()).ToList();
            codes.Distinct().Count().ShouldBe(codes.Count, key);
        }

        JsonSerializer.Serialize(Library.GetItems(LibraryResourceKeys.CropSpecies).Select(i => i.Name)).ShouldNotBeNullOrEmpty();
    }
}
