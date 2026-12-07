using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Equipment;
using CoreAndSkill.Modules.NongNghiep.Domain.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Domain.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Luật thuần của nhóm Danh mục vật tư — miền giá trị cố định và bất biến của entity, không cần Docker. Phần qua HTTP ở ActiveIngredientEndpointsTests, PesticideEndpointsTests,
// FertilizerEndpointsTests, EquipmentEndpointsTests, InputSupplierEndpointsTests.
public sealed class MaterialRulesTests
{
    // ---- FixedChoices -------------------------------------------------------------------------------------------------------------

    [Theory]
    [InlineData("INSECTICIDE", "INSECTICIDE")]
    [InlineData("insecticide", "INSECTICIDE")]
    [InlineData("Thuốc trừ sâu", "INSECTICIDE")]
    [InlineData("  thuoc   tru SAU ", "INSECTICIDE")]
    [InlineData("Chất hỗ trợ (chất trải)", "ADJUVANT")]
    [InlineData("Thuốc bảo quản nông sản sau thu hoạch", "POST_HARVEST_PRESERVATIVE")]
    public void PesticideClasses_AcceptACodeOrAVietnameseLabel_WithoutCaseOrAccents(string input, string expected)
    {
        MaterialChoices.PesticideClasses.TryNormalize(input, out var code).ShouldBeTrue(input);
        code.ShouldBe(expected);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("Thuốc trừ")]
    [InlineData("INSECTICIDES")]
    [InlineData("Phân bón vô cơ")]
    public void PesticideClasses_RejectBlankPartialAndForeignValues(string input)
        => MaterialChoices.PesticideClasses.TryNormalize(input, out _).ShouldBeFalse(input);

    [Fact]
    public void TheThirteenPesticideClassesAndFiveFertilizerClasses_HaveNoCodeInCommon_AndFitTheirColumn()
    {
        MaterialChoices.PesticideClasses.Codes.Count.ShouldBe(13);
        MaterialChoices.FertilizerClasses.Codes.Count.ShouldBe(5);
        MaterialChoices.AllMaterialClasses.Codes.Distinct().Count().ShouldBe(18);
        MaterialChoices.AllMaterialClasses.Codes.ShouldAllBe(code => code.Length <= MaterialChoices.ClassMaxLength);
    }

    [Theory]
    [InlineData("m³", "m3")]
    [InlineData("M3", "m3")]
    [InlineData("Lít", "lit")]
    [InlineData("thùng", "thung")]
    [InlineData("Lọ", "lo")]
    [InlineData("ống", "ong")]
    [InlineData("Yến", "yen")]
    public void EquipmentUnits_AcceptLabelsWithSuperscriptsAndAccents(string input, string expected)
    {
        MaterialChoices.EquipmentUnits.TryNormalize(input, out var code).ShouldBeTrue(input);
        code.ShouldBe(expected);
    }

    [Fact]
    public void UnitCounts_FollowTheSpec_SevenForMaterialsTwelveForEquipment_AndTheLabelRoundTrips()
    {
        MaterialChoices.MaterialUnits.Codes.Count.ShouldBe(7);
        MaterialChoices.EquipmentUnits.Codes.Count.ShouldBe(12);
        MaterialChoices.PackageForms.Codes.Count.ShouldBe(5);
        ViExportText.Unit("m3").ShouldBe("m³");
        ViExportText.Unit("tan").ShouldBe("tấn");
        ViExportText.MaterialClass("FUNGICIDE").ShouldBe("Thuốc trừ bệnh");
        ViExportText.MaterialClass(null).ShouldBe(string.Empty);
        ViExportText.MaterialClass("LA").ShouldBe("LA", "mã lạ trả lại chính nó");
    }

    [Fact]
    public void EveryCodeOfEveryChoice_HasAnExportLabel_ThatIsAcceptedBackAsInput()
    {
        // Nhãn có dấu của tệp xuất (ViExportText) và bí danh đã gập của đầu vào (MaterialChoices) là HAI nơi khai — test này giữ chúng khớp nhau.
        foreach (var code in MaterialChoices.AllMaterialClasses.Codes)
            MaterialChoices.AllMaterialClasses.TryNormalize(ViExportText.MaterialClass(code), out _).ShouldBeTrue(code);

        foreach (var code in MaterialChoices.MaterialGroups.Codes)
            MaterialChoices.MaterialGroups.TryNormalize(ViExportText.MaterialGroup(code), out _).ShouldBeTrue(code);

        foreach (var code in MaterialChoices.ControlStatuses.Codes)
            MaterialChoices.ControlStatuses.TryNormalize(ViExportText.ControlStatus(code), out _).ShouldBeTrue(code);

        foreach (var code in MaterialChoices.DistributionForms.Codes)
            MaterialChoices.DistributionForms.TryNormalize(ViExportText.DistributionForm(code), out _).ShouldBeTrue(code);

        foreach (var code in MaterialChoices.EquipmentUnits.Codes.Concat(MaterialChoices.MaterialUnits.Codes).Concat(MaterialChoices.PackageForms.Codes))
        {
            MaterialChoices.EquipmentUnits.TryNormalize(ViExportText.Unit(code), out _).ShouldBeTrue(code);
        }

        MaterialChoices.EquipmentClasses.TryNormalize("Thiết bị, công cụ", out _).ShouldBeTrue();
    }

    [Fact]
    public void ClassesOf_OnlyKnowsTheTwoGroups()
    {
        MaterialChoices.ClassesOf("PESTICIDE").ShouldBeSameAs(MaterialChoices.PesticideClasses);
        MaterialChoices.ClassesOf("FERTILIZER").ShouldBeSameAs(MaterialChoices.FertilizerClasses);
        MaterialChoices.ClassesOf(null).ShouldBeNull();
        MaterialChoices.ClassesOf("pesticide").ShouldBeNull("nhận mã đã chuẩn hoá, không tự chuẩn hoá");
    }

    // ---- ActiveIngredient ---------------------------------------------------------------------------------------------------------

    [Fact]
    public void ActiveIngredient_NormalizesChoices_AndKeepsThemNullWhenBlank()
    {
        var full = ActiveIngredient.Create(" HC-1 ", "  Aba  mectin ", "Phân bón", "Phân bón lá", " nguồn ", "cấm", "  ");
        var blank = ActiveIngredient.Create("HC-2", "Tên", " ", " ", null, " ", null);

        full.IsSuccess.ShouldBeTrue();
        full.Value.Code.ShouldBe("HC-1");
        full.Value.Name.ShouldBe("Aba mectin");
        full.Value.MaterialGroup.ShouldBe("FERTILIZER");
        full.Value.MaterialClass.ShouldBe("FOLIAR");
        full.Value.ControlStatus.ShouldBe("BANNED");
        full.Value.Citation.ShouldBe("nguồn");
        full.Value.Description.ShouldBeNull();
        blank.Value.MaterialGroup.ShouldBeNull();
        blank.Value.MaterialClass.ShouldBeNull();
        blank.Value.ControlStatus.ShouldBeNull();
    }

    [Fact]
    public void ActiveIngredient_RefusesAClassOfAnotherGroupOrWithoutAGroup_AndChangesNothingWhenUpdateFails()
    {
        ActiveIngredient.Create("A", "A", "PESTICIDE", "FOLIAR", null, null, null).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.MATERIAL_CLASS_INVALID");
        ActiveIngredient.Create("A", "A", null, "FOLIAR", null, null, null).IsFailure.ShouldBeTrue();
        ActiveIngredient.Create("A", "A", "KHAC", null, null, null, null).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.MATERIAL_GROUP_INVALID");
        ActiveIngredient.Create("A", "A", null, null, null, "NHE", null).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.CONTROL_STATUS_INVALID");

        var entity = ActiveIngredient.Create("A", "Tên", "PESTICIDE", "INSECTICIDE", null, null, null).Value;
        entity.Update("B", "Tên mới", "FERTILIZER", "INSECTICIDE", null, null, null, false).IsFailure.ShouldBeTrue();

        entity.Code.ShouldBe("A");
        entity.MaterialGroup.ShouldBe("PESTICIDE");
        entity.IsActive.ShouldBeTrue();
    }

    // ---- InputSupplier ------------------------------------------------------------------------------------------------------------

    [Theory]
    [InlineData(null, true)]
    [InlineData("", true)]
    [InlineData("   ", true)]
    [InlineData("0292 123456", true)]
    [InlineData("+84 292 123456", true)]
    [InlineData("abc", false)]
    [InlineData("0292-123456", false)]
    [InlineData("(0292) 123", false)]
    public void InputSupplier_PhoneAllowsOnlyDigitsPlusAndSpaces(string? phone, bool valid)
    {
        InputSupplier.IsValidPhone(phone).ShouldBe(valid);
        InputSupplier.Create("DN", "Tên", null, phone, null).IsSuccess.ShouldBe(valid);
    }

    [Fact]
    public void InputSupplier_TrimsOptionalFields_AndIsAlwaysEnterprise()
    {
        var supplier = InputSupplier.Create("DN-1", "Tên", "  Cần Thơ ", " ", " 031 ").Value;

        supplier.Address.ShouldBe("Cần Thơ");
        supplier.Phone.ShouldBeNull();
        supplier.TaxCode.ShouldBe("031");
        supplier.Source.ShouldBe(CatalogSources.Enterprise);
        supplier.LibraryKey.ShouldBeNull();
    }

    // ---- EquipmentItem ------------------------------------------------------------------------------------------------------------

    [Fact]
    public void Equipment_RequiresTheClassAndOneOfTwelveUnits()
    {
        EquipmentItem.Create("TB", "Tên", "Thiết bị, công cụ", "Thùng", null).Value.Unit.ShouldBe("thung");
        EquipmentItem.Create("TB", "Tên", "EQUIPMENT_TOOL", "ha", null).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.UNIT_INVALID");
        EquipmentItem.Create("TB", "Tên", "", "kg", null).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.CLASS_INVALID");
    }

    // ---- Pesticide, Fertilizer ----------------------------------------------------------------------------------------------------

    private static CoreAndSkill.Core.Domain.Common.Result<Pesticide> NewPesticide(
        string? @class = "INSECTICIDE",
        string? unit = "lit",
        string? package = null,
        string? distribution = "PUBLISHED",
        string? origin = "Việt Nam",
        Guid? supplier = null,
        IReadOnlyList<IngredientInput>? ingredients = null,
        IReadOnlyList<PesticideTargetInput>? targets = null)
        => Pesticide.Create("P", "Tên", @class, unit, null, package, distribution, origin, supplier ?? Guid.NewGuid(), null, null, true, ingredients ?? [], targets ?? []);

    [Fact]
    public void Pesticide_CheckEveryChoiceAndTheRequiredOrigin()
    {
        NewPesticide().IsSuccess.ShouldBeTrue();
        NewPesticide(@class: "FOLIAR").Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.CLASS_INVALID");
        NewPesticide(unit: "ha").Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.UNIT_INVALID");
        NewPesticide(package: "hop").Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.PACKAGE_FORM_INVALID");
        NewPesticide(distribution: "KHAC").Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.DISTRIBUTION_FORM_INVALID");
        NewPesticide(origin: "  ").Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.ORIGIN_REQUIRED");
        NewPesticide(supplier: Guid.Empty).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.PARENT_REQUIRED");
        NewPesticide(package: "Thùng").Value.PackageForm.ShouldBe("thung");
    }

    [Fact]
    public void Pesticide_AllowsANullSupplier_ForALibraryCopy()
        => Pesticide.Create("P", "Tên", "INSECTICIDE", "lit", null, null, "PUBLISHED", "VN", null, null, null, true, [], []).Value.SupplierId.ShouldBeNull();

    [Fact]
    public void Pesticide_RejectsBadRows_WithoutChangingAnything()
    {
        var a = Guid.NewGuid();

        NewPesticide(ingredients: [new IngredientInput(Guid.Empty, 1, "%", false)]).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.INGREDIENT_INVALID");
        NewPesticide(ingredients: [new IngredientInput(a, 1, " ", false)]).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.INGREDIENT_INVALID");
        NewPesticide(ingredients: [new IngredientInput(a, 1, new string('u', 21), false)]).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.INGREDIENT_INVALID");
        NewPesticide(ingredients: [new IngredientInput(a, -1, "%", false)]).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.CONTENT_INVALID");
        NewPesticide(ingredients: [new IngredientInput(a, 1, "%", false), new IngredientInput(a, 2, "%", true)]).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.INGREDIENT_REPEATED");
        NewPesticide(targets: [new PesticideTargetInput(null, null, Guid.Empty, null, null)]).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.TARGET_DISEASE_REQUIRED");
        NewPesticide(targets: [new PesticideTargetInput(null, null, Guid.NewGuid(), -1, null)]).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.DAYS_INVALID");

        var entity = NewPesticide(ingredients: [new IngredientInput(a, 1, "%", true)]).Value;
        entity.Update("Q", "Tên 2", "FUNGICIDE", "lit", null, null, "PUBLISHED", "VN", entity.SupplierId, null, null, false, [new IngredientInput(a, -5, "%", false)], []).IsFailure.ShouldBeTrue();

        entity.Code.ShouldBe("P");
        entity.Ingredients.Single().Content.ShouldBe(1);
        entity.IsActive.ShouldBeTrue();
    }

    [Fact]
    public void Pesticide_UpdateOverwritesRowsByPosition_KeepsTheirIds_SoftDeletesTheExtraOnes_AndAddsNewOnesWhenTheListGrows()
    {
        var a = Guid.NewGuid();
        var b = Guid.NewGuid();
        var c = Guid.NewGuid();
        var entity = NewPesticide(ingredients: [new IngredientInput(a, 1, "%", true), new IngredientInput(b, 2, "%", false)]).Value;
        var firstId = entity.Ingredients.First().Id;

        entity.Update("P", "Tên", "INSECTICIDE", "lit", null, null, "PUBLISHED", "VN", entity.SupplierId, null, null, true, [new IngredientInput(c, 9, "g/l", false)], []).IsSuccess.ShouldBeTrue();

        var live = entity.Ingredients.Where(row => !row.IsDeleted).ToList();
        live.Single().Id.ShouldBe(firstId, "dòng thứ nhất được ghi đè, giữ id");
        live.Single().ActiveIngredientId.ShouldBe(c);
        entity.Ingredients.Count(row => row.IsDeleted).ShouldBe(1);

        entity.Update("P", "Tên", "INSECTICIDE", "lit", null, null, "PUBLISHED", "VN", entity.SupplierId, null, null, true,
            [new IngredientInput(a, 1, "%", false), new IngredientInput(b, 2, "%", false), new IngredientInput(c, 3, "%", false)], []).IsSuccess.ShouldBeTrue();

        entity.Ingredients.Where(row => !row.IsDeleted).OrderBy(row => row.SortOrder).Select(row => row.ActiveIngredientId).ShouldBe([a, b, c]);
        entity.Ingredients.Count.ShouldBe(4, "giống giai đoạn của loài: dòng đã xoá mềm nằm lại, danh sách dài ra thì thêm dòng mới");
        entity.Ingredients.Count(row => row.IsDeleted).ShouldBe(1);
    }

    [Fact]
    public void Pesticide_RemoveSoftDeletesTheRows_AndFertilizerChecksItsOwnClasses()
    {
        var entity = NewPesticide(
            ingredients: [new IngredientInput(Guid.NewGuid(), 1, "%", false)], targets: [new PesticideTargetInput(null, null, Guid.NewGuid(), 1, 1)]).Value;

        entity.Remove();

        entity.IsDeleted.ShouldBeTrue();
        entity.Ingredients.ShouldAllBe(row => row.IsDeleted);
        entity.Targets.ShouldAllBe(row => row.IsDeleted);

        Fertilizer.Create("F", "Tên", "ORGANIC", "kg", null, null, "INTERNAL", "VN", Guid.NewGuid(), null, null, true, []).IsSuccess.ShouldBeTrue();
        Fertilizer.Create("F", "Tên", "INSECTICIDE", "kg", null, null, "INTERNAL", "VN", Guid.NewGuid(), null, null, true, []).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.CLASS_INVALID");
        Fertilizer.Create("F", "Tên", "ORGANIC", "kg", null, null, "INTERNAL", "", Guid.NewGuid(), null, null, true, []).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.ORIGIN_REQUIRED");
        Fertilizer.Create("F", "Tên", "ORGANIC", "kg", null, " Xám ", "INTERNAL", "VN", null, null, null, true, []).Value.Color.ShouldBe("Xám");

        var rows = new[] { new IngredientInput(Guid.NewGuid(), null, "%", true) };
        var fertilizer = Fertilizer.Create("F", "Tên", "ORGANIC", "kg", null, null, "INTERNAL", "VN", Guid.NewGuid(), null, null, true, rows).Value;
        fertilizer.Ingredients.Single().Content.ShouldBeNull();
        fertilizer.Remove();
        fertilizer.Ingredients.ShouldAllBe(row => row.IsDeleted);
    }
}
