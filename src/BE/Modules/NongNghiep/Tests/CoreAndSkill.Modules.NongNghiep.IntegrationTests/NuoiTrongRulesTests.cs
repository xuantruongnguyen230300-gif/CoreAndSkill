using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Application.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Luật của bốn danh mục nuôi trồng — miền đơn vị, entity, validator, bảng cột xuất, trang hộp thư viện theo chuỗi cha — không cần Docker.
// Phần chạy trên PostgreSQL (CRUD, trùng mã, xoá khi đang dùng, sao chép thư viện, nhập/xuất, quyền) ở các tệp *EndpointsTests.
public sealed class NuoiTrongRulesTests
{
    private static readonly Guid Group = Guid.NewGuid();

    // ---- Miền đơn vị: nhận mã lẫn nhãn tiếng Việt, chuẩn hoá về mã --------------------------------------------------------------

    [Theory]
    [InlineData("kg", "kg")]
    [InlineData("KG", "kg")]
    [InlineData("tạ", "ta")]
    [InlineData("tấn", "tan")]
    [InlineData("Tấn", "tan")]
    [InlineData(" yến ", "yen")]
    [InlineData("tan", "tan")]
    public void YieldUnit_AcceptsCodesAndVietnameseLabels_AndNormalisesToTheCode(string input, string expected)
    {
        CatalogUnits.TryNormalizeYieldUnit(input, out var code).ShouldBeTrue();
        code.ShouldBe(expected);
    }

    [Theory]
    [InlineData("cây", "cay")]
    [InlineData("công", "cong")]
    [InlineData("gốc", "goc")]
    [InlineData("ha", "ha")]
    [InlineData("m²", "m2")]
    [InlineData("M2", "m2")]
    public void BaseUnit_AcceptsCodesAndVietnameseLabels_AndNormalisesToTheCode(string input, string expected)
    {
        CatalogUnits.TryNormalizeBaseUnit(input, out var code).ShouldBeTrue();
        code.ShouldBe(expected);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("  ")]
    [InlineData("lạng")]
    [InlineData("ha ")]
    public void ABaseUnitOutsideTheDomain_IsRejected_NotGuessed(string? input)
    {
        if (input == "ha ")
        {
            // Khoảng trắng hai đầu được cắt — `ha ` hợp lệ; ca này giữ cho rõ rằng chỉ cắt đầu cuối chứ không đoán.
            CatalogUnits.TryNormalizeBaseUnit(input, out _).ShouldBeTrue();
            return;
        }

        CatalogUnits.TryNormalizeBaseUnit(input, out _).ShouldBeFalse();
        CatalogUnits.TryNormalizeYieldUnit(input, out _).ShouldBeFalse();
    }

    [Fact]
    public void AYieldUnit_IsNotABaseUnit_AndTheOtherWayRound()
    {
        CatalogUnits.TryNormalizeYieldUnit("ha", out _).ShouldBeFalse();
        CatalogUnits.TryNormalizeBaseUnit("tan", out _).ShouldBeFalse();
    }

    [Theory]
    [InlineData("CROP")]
    [InlineData("crop")]
    [InlineData("Trồng trọt")]
    public void TheField_AcceptsCropAndItsLabel(string input)
    {
        CatalogUnits.TryNormalizeField(input, out var code).ShouldBeTrue();
        code.ShouldBe("CROP");
    }

    [Theory]
    [InlineData("Chăn nuôi")]
    [InlineData("LIVESTOCK")]
    [InlineData("")]
    public void TheField_RejectsEverythingButCrop_P1Q05(string input)
        => CatalogUnits.TryNormalizeField(input, out _).ShouldBeFalse();

    [Fact]
    public void EveryUnitCode_HasAVietnameseExportLabel_AndEveryLabelFoldsBackToItsCode()
    {
        foreach (var code in CatalogUnits.YieldUnits.Concat(CatalogUnits.BaseUnits))
        {
            var label = ViExportText.Unit(code);
            label.ShouldNotBeNullOrWhiteSpace(code);

            // Nhãn xuất ra phải nhập lại được: tệp xuất rồi nhập lại không làm mất đơn vị.
            var parsed = CatalogUnits.YieldUnits.Contains(code)
                ? CatalogUnits.TryNormalizeYieldUnit(label, out var back)
                : CatalogUnits.TryNormalizeBaseUnit(label, out back);
            parsed.ShouldBeTrue(code);
            back.ShouldBe(code);
        }
    }

    // ---- Entity ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public void ACropGroup_NormalisesLabelsToCodes_AndTrimsTheDescription()
    {
        var group = CropGroup.Create(" TT01.02 ", "Cây   rau", "Trồng trọt", "Tấn", "ha", "  ", true).Value;

        group.Code.ShouldBe("TT01.02");
        group.CodeKey.ShouldBe("TT01.02");
        group.Name.ShouldBe("Cây rau");
        group.Field.ShouldBe("CROP");
        group.YieldUnit.ShouldBe("tan");
        group.BaseUnit.ShouldBe("ha");
        group.Description.ShouldBeNull("ô mô tả chỉ có khoảng trắng lưu null");
        group.Source.ShouldBe(CatalogSources.Enterprise);
    }

    [Fact]
    public void ARejectedCropGroupUpdate_ChangesNothing()
    {
        var group = CropGroup.Create("A", "Tên", "CROP", "tan", "ha", "mô tả").Value;

        group.Update("B", "Tên mới", "CROP", "tan", "lạng", null, false).Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.UNIT_INVALID");

        group.Code.ShouldBe("A");
        group.Name.ShouldBe("Tên");
        group.Description.ShouldBe("mô tả");
        group.IsActive.ShouldBeTrue();
    }

    private static Result<CropSpecies> NewSpecies(params string[] stageNames)
        => CropSpecies.Create(
            Group, "00556", "Thuốc dòi", null, "tan", "ha", null, null, null, null, null, true,
            stageNames.Select(name => new CropSpeciesStageInput(name, null)).ToList());

    [Fact]
    public void ASpecies_NumbersItsStagesFromOne_InTheOrderGiven()
    {
        var species = NewSpecies("Nảy mầm", "Ra lá", "Thu hoạch").Value;

        species.Stages.OrderBy(s => s.SortOrder).Select(s => (s.SortOrder, s.Name)).ShouldBe([(1, "Nảy mầm"), (2, "Ra lá"), (3, "Thu hoạch")]);
    }

    [Fact]
    public void UpdatingTheStages_ReusesRowsByPosition_SoftDeletesTheSurplus_AndAddsTheMissing()
    {
        var species = NewSpecies("A", "B", "C").Value;
        var ids = species.Stages.OrderBy(s => s.SortOrder).Select(s => s.Id).ToList();

        // Rút còn hai dòng: dòng 1, 2 giữ id và đổi chữ; dòng 3 bị xoá mềm.
        species.Update(Group, "00556", "Thuốc dòi", null, "tan", "ha", null, null, null, null, null, true,
            [new CropSpeciesStageInput("A2", null), new CropSpeciesStageInput("B2", null)]).IsSuccess.ShouldBeTrue();

        var live = species.Stages.Where(s => !s.IsDeleted).OrderBy(s => s.SortOrder).ToList();
        live.Select(s => (s.Id, s.Name)).ShouldBe([(ids[0], "A2"), (ids[1], "B2")]);
        species.Stages.Single(s => s.Id == ids[2]).IsDeleted.ShouldBeTrue();

        // Mở rộng lên bốn dòng: hai dòng đầu giữ id, hai dòng mới được thêm và đánh số 3, 4 (LCT-AC-07.4 đánh lại từ 1).
        species.Update(Group, "00556", "Thuốc dòi", null, "tan", "ha", null, null, null, null, null, true,
            [new("A3", null), new("B3", null), new("C3", null), new("D3", null)]).IsSuccess.ShouldBeTrue();

        species.Stages.Where(s => !s.IsDeleted).OrderBy(s => s.SortOrder).Select(s => (s.SortOrder, s.Name)).ShouldBe(
            [(1, "A3"), (2, "B3"), (3, "C3"), (4, "D3")]);
        species.Stages.Where(s => !s.IsDeleted).Take(2).Select(s => s.Id).ShouldBe(ids.Take(2));
    }

    [Fact]
    public void ARejectedSpeciesUpdate_ChangesNeitherTheFieldsNorTheStages()
    {
        var species = NewSpecies("A").Value;

        species.Update(Group, "00556", "Thuốc dòi", null, "tan", "ha", -1, null, null, null, null, true, [new("X", null), new("Y", null)])
            .Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.DAYS_INVALID");

        species.Stages.Count.ShouldBe(1);
        species.Stages.Single().Name.ShouldBe("A");
        species.GrowthDays.ShouldBeNull();
    }

    [Fact]
    public void RemovingASpecies_SoftDeletesItsStagesToo()
    {
        var species = NewSpecies("A", "B").Value;

        species.Remove();

        species.IsDeleted.ShouldBeTrue();
        species.Stages.ShouldAllBe(s => s.IsDeleted);
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(100001)]
    public void TheDaysOfASpecies_AreBetweenZeroAndTheCeiling(int days)
        => CropSpecies.Create(Group, "C", "T", null, "tan", "ha", days, null, null, null, null, true, []).Error!.Code
            .ShouldBe("NONGNGHIEP.CATALOG.DAYS_INVALID");

    [Fact]
    public void ASpecies_NeedsAParent_AndAStageNeedsAName()
    {
        CropSpecies.Create(Guid.Empty, "C", "T", null, "tan", "ha", null, null, null, null, null, true, []).Error!.Code
            .ShouldBe("NONGNGHIEP.CATALOG.PARENT_REQUIRED");
        NewSpecies("  ").Error!.Code.ShouldBe("NONGNGHIEP.CATALOG.STAGE_NAME_REQUIRED");
    }

    // ---- Validator: khoá fieldErrors đúng dạng card ------------------------------------------------------------------------------

    private static IReadOnlyList<(string Property, string Code)> Errors<T>(FluentValidation.IValidator<T> validator, T command)
        => validator.Validate(command).Errors.Select(e => (e.PropertyName, e.ErrorCode)).Order().ToList();

    private static CreateCropSpeciesCommand Species(
        IReadOnlyList<CropSpeciesStageRow>? stages = null, int? growth = null, Guid? groupId = null, string yieldUnit = "tan")
        => new(groupId ?? Group, "00556", "Thuốc dòi", null, yieldUnit, "ha", growth, null, null, null, null, true, stages);

    [Fact]
    public void TheSpeciesValidator_PutsEachStageErrorUnderItsOwnRowKey_WithMaxLengthParams()
    {
        var validator = new CreateCropSpeciesCommandValidator();
        var rows = new List<CropSpeciesStageRow?>
        {
            new("Hợp lệ", null),
            new("  ", null),
            new(new string('x', 201), new string('y', 1001)),
            null,
        };

        var result = validator.Validate(Species(rows!));

        result.Errors.Select(e => (e.PropertyName, e.ErrorCode)).Order().ShouldBe(
            new[]
            {
                ("Stages[1].Name", CommonErrors.Required.Code),
                ("Stages[2].Description", CommonErrors.MaxLength.Code),
                ("Stages[2].Name", CommonErrors.MaxLength.Code),
                ("Stages[3]", CommonErrors.Required.Code),
            }.Order());

        var name = result.Errors.Single(e => e.PropertyName == "Stages[2].Name");
        name.FormattedMessagePlaceholderValues["MaxLength"].ShouldBe(200);
    }

    [Fact]
    public void TheSpeciesValidator_RejectsMoreThanFiftyStages_AndBadDaysAndUnits()
    {
        var validator = new CreateCropSpeciesCommandValidator();

        Errors(validator, Species(Enumerable.Range(0, 51).Select(i => new CropSpeciesStageRow($"G{i}", null)).ToList()))
            .ShouldBe([("Stages", CommonErrors.MaxItems.Code)]);
        Errors(validator, Species(growth: -5)).ShouldBe([("GrowthDays", CommonErrors.Format.Code)]);
        Errors(validator, Species(groupId: Guid.Empty)).ShouldBe([("CropGroupId", CommonErrors.Required.Code)]);
        Errors(validator, Species(yieldUnit: "lạng")).ShouldBe([("YieldUnit", CommonErrors.Format.Code)]);
        Errors(validator, Species(stages: null)).ShouldBeEmpty("Stages vắng là không có giai đoạn nào");
    }

    [Fact]
    public void TheBatchProductValidator_PutsEachRowErrorUnderItemsIndexKey()
    {
        var validator = new CreateAgriProductsCommandValidator();
        var rows = new List<AgriProductRow?>
        {
            new("TT-1", "Tía tô tươi", "kg"),
            new("", "Tên", "kg"),
            new("TT-3", new string('n', 201), "lạng"),
            new("TT-4", "Tên", null),
            null,
        };

        Errors(validator, new CreateAgriProductsCommand(Group, rows!)).ShouldBe(
            new[]
            {
                ("Items[1].Code", CommonErrors.Required.Code),
                ("Items[2].Name", CommonErrors.MaxLength.Code),
                ("Items[2].Unit", CommonErrors.Format.Code),
                ("Items[3].Unit", CommonErrors.Required.Code),
                ("Items[4]", CommonErrors.Required.Code),
            }.Order());
    }

    [Theory]
    [InlineData(null)]
    public void TheBatchProductValidator_RequiresAtLeastOneRow_AndAtMostFifty(IReadOnlyList<AgriProductRow>? rows)
    {
        var validator = new CreateAgriProductsCommandValidator();

        Errors(validator, new CreateAgriProductsCommand(Group, rows)).ShouldBe([("Items", CommonErrors.Required.Code)]);
        Errors(validator, new CreateAgriProductsCommand(Group, [])).ShouldBe([("Items", CommonErrors.Required.Code)]);
        Errors(validator, new CreateAgriProductsCommand(Group, Enumerable.Range(0, 51).Select(i => new AgriProductRow($"C{i}", "T", "kg")).ToList()))
            .ShouldBe([("Items", CommonErrors.MaxItems.Code)]);
    }

    [Fact]
    public void ThePlainCommandValidators_ShareTheCodeAndNameRules_AndRequireTheirParent()
    {
        Errors(new CreateCropGroupCommandValidator(), new CreateCropGroupCommand(" ", "", "CROP", "tan", "ha", null)).ShouldBe(
            [("Code", CommonErrors.Required.Code), ("Name", CommonErrors.Required.Code)]);
        Errors(new CreateCropGroupCommandValidator(), new CreateCropGroupCommand("C", "N", "LIVESTOCK", "tan", "ha", new string('d', 1001))).ShouldBe(
            [("Description", CommonErrors.MaxLength.Code), ("Field", CommonErrors.Format.Code)]);
        Errors(new CreateAgriProductCommandValidator(), new CreateAgriProductCommand(Guid.Empty, "C", "N", "kg")).ShouldBe(
            [("CropSpeciesId", CommonErrors.Required.Code)]);
        Errors(new CreateCropVarietyCommandValidator(), new CreateCropVarietyCommand(Group, "C", "N", "ha", null)).ShouldBe(
            [("Unit", CommonErrors.Format.Code)]);
    }

    // ---- CatalogFailures ---------------------------------------------------------------------------------------------------------

    [Fact]
    public void CodeTaken_IsAValidationFailure_WithTheSharedCode_AndTheCodeParam_UnderTheCodeKey()
    {
        var error = CatalogFailures.CodeTaken("Code", "TT01.02");

        error.Code.ShouldBe(CommonErrors.ValidationFailed.Code);
        var field = error.FieldErrors["Code"].ShouldHaveSingleItem();
        field.Code.ShouldBe("NONGNGHIEP.CATALOG.CODE_TAKEN");
        field.Params["Code"].ShouldBe("TT01.02");
    }

    [Fact]
    public void SeveralFailures_OnTheSameKey_AreGroupedInOneList()
    {
        var error = CatalogFailures.At(
        [
            ("Items[0].Code", CatalogErrors.CodeRepeated.WithParams(("Code", "A"))),
            ("Items[0].Code", CatalogErrors.CodeTaken.WithParams(("Code", "A"))),
            ("CropSpeciesId", AgriProductErrors.CropSpeciesInactive),
        ]);

        error.FieldErrors.Keys.Order().ShouldBe(["CropSpeciesId", "Items[0].Code"]);
        error.FieldErrors["Items[0].Code"].Select(f => f.Code).ShouldBe(["NONGNGHIEP.CATALOG.CODE_REPEATED", "NONGNGHIEP.CATALOG.CODE_TAKEN"]);
    }

    // ---- Bảng cột xuất: đúng cột của lưới, khoá ổn định --------------------------------------------------------------------------

    [Fact]
    public void TheExportColumns_AreTheGridColumns_InTheGridOrder()
    {
        CropGroupExport.Definition.ColumnKeys.ShouldBe(["code", "name", "field", "source", "isActive"]);
        CropSpeciesExport.Definition.ColumnKeys.ShouldBe(["code", "name", "scientificName", "cropGroup", "source", "isActive"]);
        AgriProductExport.Definition.ColumnKeys.ShouldBe(["code", "name", "unit", "cropSpecies", "cropGroup", "field", "source", "isActive"]);
        CropVarietyExport.Definition.ColumnKeys.ShouldBe(["code", "name", "cropSpecies", "cropGroup", "source", "isActive"]);

        CropGroupExport.Definition.FileNamePrefix.ShouldBe("nhom-nuoi-trong");
        CropSpeciesExport.Definition.FileNamePrefix.ShouldBe("loai-cay-trong");
        AgriProductExport.Definition.FileNamePrefix.ShouldBe("san-pham-nong-nghiep");
        CropVarietyExport.Definition.FileNamePrefix.ShouldBe("giong-cay-trong");
    }

    [Fact]
    public void TheExportValidator_RejectsUnknownAndRepeatedColumns_AndAcceptsTheAllowlist()
    {
        var validator = new ExportCropSpeciesCommandValidator();

        Errors(validator, new ExportCropSpeciesCommand(Columns: ["code", "name"])).ShouldBeEmpty();
        Errors(validator, new ExportCropSpeciesCommand(Columns: ["code", "code"])).ShouldBe([("Columns", CommonErrors.Format.Code)]);
        Errors(validator, new ExportCropSpeciesCommand(Columns: ["khong-co"])).ShouldBe([("Columns", CommonErrors.Format.Code)]);
        Errors(validator, new ExportCropSpeciesCommand(Format: "pdf")).ShouldBe([("Format", CommonErrors.Format.Code)]);
        Errors(validator, new ExportCropSpeciesCommand(SortBy: "cropGroupName")).ShouldBeEmpty("cột sắp xếp riêng của loài");
        Errors(validator, new ExportCropSpeciesCommand(SortBy: "unit")).ShouldBe([("SortBy", CommonErrors.Format.Code)]);
    }

    [Fact]
    public void TheListValidators_AllowTheirOwnSortColumns_AndNoOthers()
    {
        Errors(new GetCropSpeciesListQueryValidator(), new GetCropSpeciesListQuery(SortBy: "scientificName")).ShouldBeEmpty();
        Errors(new GetCropSpeciesListQueryValidator(), new GetCropSpeciesListQuery(SortBy: "unit")).ShouldBe([("SortBy", CommonErrors.Format.Code)]);
        Errors(new GetAgriProductsListQueryValidator(), new GetAgriProductsListQuery(SortBy: "cropSpeciesName")).ShouldBeEmpty();
        Errors(new GetCropVarietiesListQueryValidator(), new GetCropVarietiesListQuery(SortBy: "cropGroupName")).ShouldBeEmpty();
        Errors(new GetCropGroupsListQueryValidator(), new GetCropGroupsListQuery(SortBy: "cropGroupName")).ShouldBe([("SortBy", CommonErrors.Format.Code)]);
    }

    // ---- Hộp thư viện: trường của tổ tiên (nhóm của sản phẩm qua loài mẫu) ------------------------------------------------------

    private static (GetLibraryItemsQueryHandler Handler, FakeLibraryResource Products) ThreeLevelLibrary()
    {
        const string products = "agri-products";
        var library = LibraryOf(
            groups: [FakeLibrary.GroupItem("g.rau", "TT01.02", "Cây rau"), FakeLibrary.GroupItem("g.cu", "TT01.04", "Cây củ")],
            species:
            [
                FakeLibrary.SpeciesItem("s.tiato", "00221", "Tía tô", "g.rau"),
                FakeLibrary.SpeciesItem("s.khoailang", "00052", "Khoai lang", "g.cu"),
            ],
            products:
            [
                "{ \"key\": \"p.tiato\", \"code\": \"TT00070-01\", \"name\": \"Tía tô tươi\", \"unit\": \"kg\", \"cropSpeciesKey\": \"s.tiato\" }",
                "{ \"key\": \"p.ngon\", \"code\": \"TT00086-02\", \"name\": \"Ngọn rau lang\", \"unit\": \"kg\", \"cropSpeciesKey\": \"s.khoailang\" }",
            ]);

        var groupResource = new FakeLibraryResource(FakeLibrary.Groups);
        var speciesResource = new FakeLibraryResource(
            FakeLibrary.Species, new Dictionary<string, string> { ["cropGroupKey"] = FakeLibrary.Groups });
        var productResource = new FakeLibraryResource(
            products,
            new Dictionary<string, string> { ["cropSpeciesKey"] = FakeLibrary.Species },
            display: ["unit", "cropSpeciesKey", "cropGroupKey"],
            filters: ["cropGroupKey", "cropSpeciesKey"]);

        return (new GetLibraryItemsQueryHandler(library, [groupResource, speciesResource, productResource]), productResource);
    }

    private static ISampleLibrary LibraryOf(string[] groups, string[] species, string[] products)
        => CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData.SampleLibrary.FromJson(
            new Dictionary<string, string>
            {
                [FakeLibrary.Groups] = FakeLibrary.LibraryFile(groups),
                [FakeLibrary.Species] = FakeLibrary.LibraryFile(species),
                ["agri-products"] = FakeLibrary.LibraryFile(products),
            });

    [Fact]
    public async Task ALibraryRowOfAProduct_ShowsItsSpeciesAndGroupNames_ResolvedThroughTheChain()
    {
        var (handler, _) = ThreeLevelLibrary();

        var page = (await handler.Handle(new GetLibraryItemsQuery("agri-products"), default)).Value;

        var row = page.Items.Single(i => i.Key == "p.tiato");
        row.Fields["unit"].ShouldBe("kg");
        row.Fields["cropSpeciesKey"].ShouldBe("s.tiato");
        row.Fields["cropSpeciesName"].ShouldBe("Tía tô");
        row.Fields["cropGroupKey"].ShouldBe("g.rau", "khoá nhóm lấy lên từ loài mẫu — sản phẩm không mang khoá nhóm");
        row.Fields["cropGroupName"].ShouldBe("Cây rau");
    }

    [Fact]
    public async Task TheLibraryBox_FiltersAProductByTheGroupOfItsSpecies_AndBySpecies()
    {
        var (handler, _) = ThreeLevelLibrary();

        var byGroup = (await handler.Handle(
            new GetLibraryItemsQuery("agri-products", Filters: new Dictionary<string, string> { ["cropGroupKey"] = "g.cu" }), default)).Value;
        var bySpecies = (await handler.Handle(
            new GetLibraryItemsQuery("agri-products", Filters: new Dictionary<string, string> { ["cropSpeciesKey"] = "s.tiato" }), default)).Value;

        byGroup.Items.Select(i => i.Key).ShouldBe(["p.ngon"]);
        bySpecies.Items.Select(i => i.Key).ShouldBe(["p.tiato"]);
    }
}
