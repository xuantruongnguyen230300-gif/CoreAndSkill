using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Thư viện mẫu của bốn danh mục vật tư có nút *Thêm từ hệ thống* (ADR-0178 quyết định 11): mỗi tài nguyên có ILibraryResource đăng ký và một tệp nhúng, tệp RỖNG ở bản đầu
// (spec §8 của hoạt chất, thuốc, phân bón, thiết bị — không bịa dữ liệu). Doanh nghiệp vật tư không có thư viện. Cần Docker daemon (host thật để lấy ILibraryResource thật).
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class VatTuLibraryFilesTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>
{
    private static readonly string[] Keys =
        [LibraryResourceKeys.ActiveIngredients, LibraryResourceKeys.Pesticides, LibraryResourceKeys.Fertilizers, LibraryResourceKeys.Equipment];

    private ISampleLibrary Library => fixture.Host.Services.GetRequiredService<ISampleLibrary>();

    [Fact]
    public void TheFourFiles_AreEmpty_AndCarryTheVersion()
    {
        foreach (var key in Keys)
        {
            Library.GetItems(key).ShouldBeEmpty($"{key}: thư viện rỗng ở bản đầu (spec §8)");
            Library.GetVersion(key).ShouldBe("2026-11-28", key);
        }
    }

    [Fact]
    public void EveryResource_IsRegistered_WithTheFieldsOfTheCard_AndSuppliersHaveNone()
    {
        using var scope = fixture.Host.Services.CreateScope();
        var resources = scope.ServiceProvider.GetServices<ILibraryResource>().ToDictionary(r => r.ResourceKey);

        foreach (var key in Keys)
            resources.ShouldContainKey(key);

        resources.ShouldNotContainKey("input-suppliers");
        resources[LibraryResourceKeys.ActiveIngredients].DisplayFields.ShouldBe(["materialGroup", "materialClass", "controlStatus"]);
        resources[LibraryResourceKeys.ActiveIngredients].FilterFields.ShouldBe(["materialGroup"]);
        resources[LibraryResourceKeys.Pesticides].DisplayFields.ShouldBe(["class", "unit"]);
        resources[LibraryResourceKeys.Pesticides].FilterFields.ShouldBe(["class"]);
        resources[LibraryResourceKeys.Fertilizers].FilterFields.ShouldBe(["class"]);
        resources[LibraryResourceKeys.Equipment].DisplayFields.ShouldBe(["equipmentClass", "unit"]);
        resources[LibraryResourceKeys.Equipment].FilterFields.ShouldBeEmpty();
        foreach (var key in Keys)
            resources[key].ParentKeyFields.ShouldBeEmpty($"{key}: bản mẫu chưa mang dòng cha (card §7)");

        SampleLibraryIntegrity.Validate(Library, resources.Values).ShouldBeEmpty();
    }
}
