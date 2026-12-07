using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Thư viện mẫu của ba danh mục dịch bệnh có nút *Thêm từ hệ thống* (ADR-0178 quyết định 11): mỗi tài nguyên có ILibraryResource đăng ký và một tệp nhúng, tệp RỖNG ở bản đầu
// (spec §8 của vị trí gây bệnh, tác nhân, dịch bệnh — không bịa dữ liệu). Ngân hàng giá không có thư viện. Cần Docker daemon (host thật để lấy ILibraryResource thật).
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class DichBenhLibraryFilesTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>
{
    private static readonly string[] Keys = [LibraryResourceKeys.DiseaseLocations, LibraryResourceKeys.Pathogens, LibraryResourceKeys.Diseases];

    private ISampleLibrary Library => fixture.Host.Services.GetRequiredService<ISampleLibrary>();

    [Fact]
    public void TheThreeFiles_AreEmpty_AndCarryTheVersion()
    {
        foreach (var key in Keys)
        {
            Library.GetItems(key).ShouldBeEmpty($"{key}: thư viện rỗng ở bản đầu (spec §8)");
            Library.GetVersion(key).ShouldBe("2026-11-28", key);
        }
    }

    [Fact]
    public void EveryResource_IsRegistered_WithTheFieldsOfTheCard_AndThePriceBankHasNone()
    {
        using var scope = fixture.Host.Services.CreateScope();
        var resources = scope.ServiceProvider.GetServices<ILibraryResource>().ToDictionary(r => r.ResourceKey);

        foreach (var key in Keys)
            resources.ShouldContainKey(key);

        resources.ShouldNotContainKey("price-bank");
        resources[LibraryResourceKeys.DiseaseLocations].DisplayFields.ShouldBeEmpty();
        resources[LibraryResourceKeys.DiseaseLocations].FilterFields.ShouldBeEmpty();
        resources[LibraryResourceKeys.DiseaseLocations].ParentKeyFields.ShouldBeEmpty("vị trí là gốc");
        resources[LibraryResourceKeys.Pathogens].DisplayFields.ShouldBe(["pathogenGroup", "scientificName"]);
        resources[LibraryResourceKeys.Pathogens].FilterFields.ShouldBe(["pathogenGroup"]);
        resources[LibraryResourceKeys.Pathogens].ParentKeyFields.ShouldBeEmpty("tác nhân là gốc");
        resources[LibraryResourceKeys.Diseases].DisplayFields.ShouldBe(["scientificName", "pathogenKey"]);
        resources[LibraryResourceKeys.Diseases].FilterFields.ShouldBe(["pathogenKey"]);
        resources[LibraryResourceKeys.Diseases].ParentKeyFields.ShouldBe(
            new Dictionary<string, string> { ["pathogenKey"] = "pathogens", ["diseaseLocationKey"] = "disease-locations" });

        SampleLibraryIntegrity.Validate(Library, resources.Values).ShouldBeEmpty();
    }
}
