using System.Net;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Pesticides;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using CoreAndSkill.Tests.Shared;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Các chỗ NỐI của lượt Danh mục dịch bệnh và Ngân hàng giá vào các danh mục đã dựng:
//   • dòng đối tượng phòng trừ của thuốc nay có khoá ngoài thật tới dịch bệnh và kiểm tồn tại, trạng thái (TBV-BR-04, card pesticides.md §1, §3);
//   • dịch bệnh đang được thuốc dùng thì không xoá được (DBH-AC-03.6);
//   • năm danh mục vật tư (giống, thuốc, phân bón, hoạt chất, thiết bị) không xoá được khi còn dòng giá ở Ngân hàng giá — `PriceCount` của IN_USE.
// Cần Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class DiseaseAndPriceWiringTests(CatalogFixture fixture) : IClassFixture<CatalogFixture>, IAsyncLifetime
{
    private NongNghiepTestHost Host => fixture.Host;

    private NongNghiepApi Api => Host.Admin;

    public Task InitializeAsync() => Host.ResetDataAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private static object PesticideBody(Guid supplier, string code, object[] targets, string? version = null)
        => new
        {
            code, name = "Thuốc A", @class = "INSECTICIDE", unit = "lit", distributionForm = "PUBLISHED", originCountry = "Việt Nam", supplierId = supplier, isActive = true, targets, version,
        };

    private static object Target(Guid disease) => new { diseaseId = disease, preHarvestDays = 7, reentryDays = 1 };

    // ---- Dòng đối tượng phòng trừ → dịch bệnh ----------------------------------------------------------------------------------------

    [Fact]
    public async Task APesticideTarget_MustPointAtARealDisease_AndAStoppedOneIsRefusedOnlyWhenNewlyAdded()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var stopped = await Host.DiseaseAsync("DB-OLD", isActive: false);
        var live = await Host.DiseaseAsync("DB-001", "Sâu tơ");

        var missing = await Api.PostAsync("pesticides", PesticideBody(supplier, "P-1", [Target(live), Target(Guid.NewGuid())]));
        var inactive = await Api.PostAsync("pesticides", PesticideBody(supplier, "P-2", [Target(stopped)]));

        missing.Status.ShouldBe(HttpStatusCode.BadRequest, missing.Describe());
        missing.FieldCodes("Targets[1].DiseaseId").ShouldBe(["NONGNGHIEP.PESTICIDE.DISEASE_NOT_FOUND"]);
        missing.FieldCodes("Targets[0].DiseaseId").ShouldBeEmpty();
        inactive.FieldCodes("Targets[0].DiseaseId").ShouldBe(["NONGNGHIEP.PESTICIDE.DISEASE_INACTIVE"], "thêm dòng mới với dịch bệnh ngừng hoạt động");
        (await Api.ItemsAsync("pesticides")).ShouldBeEmpty();

        // Thuốc đã có dòng trỏ tới dịch bệnh, dịch bệnh sau đó ngừng hoạt động: giữ nguyên dòng đó thì sửa được; thêm dòng mới với bản ngừng thì không.
        var id = (await Api.PostAsync("pesticides", PesticideBody(supplier, "P-3", [Target(live)]))).CreatedId;
        var disease = (await Api.GetAsync($"diseases/{live}")).Data;
        (await Api.PutAsync(
            $"diseases/{live}",
            new { code = "DB-001", name = "Sâu tơ", field = "CROP", isActive = false, version = disease.GetProperty("version").GetString() })).Status.ShouldBe(HttpStatusCode.OK);
        var version = (await Api.GetAsync($"pesticides/{id}")).Data.GetProperty("version").GetString();

        var keep = await Api.PutAsync($"pesticides/{id}", PesticideBody(supplier, "P-3", [Target(live)], version));
        keep.Status.ShouldBe(HttpStatusCode.OK, "dòng đã có giữ được dù dịch bệnh ngừng hoạt động: " + keep.Describe());
        version = (await Api.GetAsync($"pesticides/{id}")).Data.GetProperty("version").GetString();
        var added = await Api.PutAsync($"pesticides/{id}", PesticideBody(supplier, "P-3", [Target(live), Target(stopped)], version));
        added.FieldCodes("Targets[1].DiseaseId").ShouldBe(["NONGNGHIEP.PESTICIDE.DISEASE_INACTIVE"]);
    }

    [Fact]
    public async Task ThePesticideDetail_ReadsTheDiseaseCodeNameAndStatus()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var disease = await Host.DiseaseAsync("DB-001", "Sâu tơ");
        var created = await Api.PostAsync("pesticides", PesticideBody(supplier, "P-1", [Target(disease)]));

        var target = (await Api.GetAsync($"pesticides/{created.CreatedId}")).Data.GetProperty("targets").EnumerateArray().Single();

        target.GetProperty("diseaseId").GetString().ShouldBe(disease.ToString());
        target.GetProperty("diseaseCode").GetString().ShouldBe("DB-001");
        target.GetProperty("diseaseName").GetString().ShouldBe("Sâu tơ");
        target.GetProperty("diseaseIsActive").GetBoolean().ShouldBeTrue();
    }

    [Fact]
    public async Task TheDatabaseHoldsTheForeignKey_ADiseaseIdThatIsNotADiseaseIsRefusedAtTheTable()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var disease = await Host.DiseaseAsync("DB-001");
        var pesticide = await Host.PesticideAsync(supplier, "P-1", targets: [new PesticideTargetRow(null, null, disease, null, null)]);

        await using var connection = new NpgsqlConnection(Host.Db.ConnectionString);
        await connection.OpenAsync();
        await using var insert = new NpgsqlCommand(
            "INSERT INTO nong_nghiep.pesticide_target (id, tenant_id, pesticide_id, sort_order, disease_id) "
            + "SELECT gen_random_uuid(), tenant_id, pesticide_id, 9, gen_random_uuid() FROM nong_nghiep.pesticide_target WHERE pesticide_id = @p LIMIT 1",
            connection);
        insert.Parameters.AddWithValue("p", pesticide);
        var error = await Should.ThrowAsync<PostgresException>(() => insert.ExecuteNonQueryAsync());

        error.SqlState.ShouldBe("23503", "khoá ngoài pesticide_target.disease_id → disease");
        error.ConstraintName.ShouldBe("fk_pesticide_target_disease_id");
    }

    [Fact]
    public async Task ADiseaseUsedByAPesticide_CannotBeDeleted_UntilThePesticideIsGone_DBH_AC_03_6()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var disease = await Host.DiseaseAsync("DB-001", "Sâu tơ");
        var one = await Host.PesticideAsync(supplier, "P-1", targets: [new PesticideTargetRow(null, null, disease, null, null), new PesticideTargetRow(null, null, disease, 1, 1)]);
        await Host.PesticideAsync(supplier, "P-2", targets: [new PesticideTargetRow(null, null, disease, null, null)]);

        var refused = await Api.DeleteAsync($"diseases/{disease}");

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe("NONGNGHIEP.DISEASE.IN_USE");
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Sâu tơ");
        parameters.GetProperty("PesticideCount").GetString().ShouldBe("2", "mỗi thuốc đếm một lần dù có hai dòng");

        (await Api.DeleteAsync($"pesticides/{one}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"diseases/{disease}")).Status.ShouldBe(HttpStatusCode.UnprocessableEntity, "còn thuốc P-2");
    }

    // ---- Năm danh mục vật tư → Ngân hàng giá ------------------------------------------------------------------------------------------

    [Theory]
    [InlineData("crop-varieties", "CROP_VARIETY", "NONGNGHIEP.CROP_VARIETY.IN_USE")]
    [InlineData("pesticides", "PESTICIDE", "NONGNGHIEP.PESTICIDE.IN_USE")]
    [InlineData("fertilizers", "FERTILIZER", "NONGNGHIEP.FERTILIZER.IN_USE")]
    [InlineData("active-ingredients", "ACTIVE_INGREDIENT", "NONGNGHIEP.ACTIVE_INGREDIENT.IN_USE")]
    [InlineData("equipment", "EQUIPMENT", "NONGNGHIEP.EQUIPMENT.IN_USE")]
    public async Task AMaterialWithAPrice_CannotBeDeleted_AndCarriesPriceCount_UntilThePriceIsDeleted(string resource, string group, string inUseCode)
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var cropGroup = await Host.GroupAsync("G1");
        var species = await Host.SpeciesAsync(cropGroup, "S1");
        var material = group switch
        {
            "CROP_VARIETY" => await Host.VarietyAsync(species, "M-1", "Vật tư mẫu"),
            "PESTICIDE" => await Host.PesticideAsync(supplier, "M-1", "Vật tư mẫu"),
            "FERTILIZER" => await Host.FertilizerAsync(supplier, "M-1", "Vật tư mẫu"),
            "ACTIVE_INGREDIENT" => await Host.IngredientAsync("M-1", "Vật tư mẫu"),
            _ => await Host.EquipmentAsync("M-1", "Vật tư mẫu"),
        };
        var price = await Host.PriceAsync(group, material);

        var refused = await Api.DeleteAsync($"{resource}/{material}");

        refused.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, refused.Describe());
        refused.ErrorCode.ShouldBe(inUseCode);
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("Name").GetString().ShouldBe("Vật tư mẫu");
        parameters.GetProperty("PriceCount").GetString().ShouldBe("1");
        (await Api.GetAsync($"{resource}/{material}")).Status.ShouldBe(HttpStatusCode.OK, "không xoá gì");

        (await Api.DeleteAsync($"price-bank/{price}")).Status.ShouldBe(HttpStatusCode.OK);
        (await Api.DeleteAsync($"{resource}/{material}")).Status.ShouldBe(HttpStatusCode.OK, "hết dòng giá thì xoá được");
    }

    [Fact]
    public async Task AnActiveIngredientInAPesticideAndPriced_ReportsBothCounts()
    {
        var supplier = await Host.SupplierAsync("DN-001");
        var ingredient = await Host.IngredientAsync("HC-1", "Abamectin");
        await Host.PesticideAsync(supplier, "P-1", ingredients: [new MaterialIngredientRow(ingredient, 1, "%")]);
        await Host.PriceAsync("ACTIVE_INGREDIENT", ingredient);

        var refused = await Api.DeleteAsync($"active-ingredients/{ingredient}");

        refused.ErrorCode.ShouldBe("NONGNGHIEP.ACTIVE_INGREDIENT.IN_USE");
        var parameters = refused.Envelope.GetProperty("error").GetProperty("messageParams");
        parameters.GetProperty("PesticideCount").GetString().ShouldBe("1");
        parameters.GetProperty("FertilizerCount").GetString().ShouldBe("0");
        parameters.GetProperty("PriceCount").GetString().ShouldBe("1");
    }

    [Fact]
    public async Task ADeletedPrice_DoesNotBlockDeletingTheMaterial()
    {
        var equipment = await Host.EquipmentAsync("TB-1");
        var price = await Host.PriceAsync("EQUIPMENT", equipment);
        (await Api.DeleteAsync($"price-bank/{price}")).Status.ShouldBe(HttpStatusCode.OK);

        (await Api.DeleteAsync($"equipment/{equipment}")).Status.ShouldBe(HttpStatusCode.OK, "dòng giá đã xoá mềm không chặn");
    }
}
