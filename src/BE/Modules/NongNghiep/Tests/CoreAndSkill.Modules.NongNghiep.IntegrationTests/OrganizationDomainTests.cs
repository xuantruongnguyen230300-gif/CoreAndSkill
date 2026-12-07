using CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Addresses;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// Luật thuần của entity Tổ chức sản xuất (nhóm sản xuất, nông hộ, vườn, ban quản lý) và công thức số tổng hợp — không cần database, không cần Docker.
public sealed class OrganizationDomainTests
{
    private static AdministrativeAddress Address(string? detail = "Ấp Trong")
        => AdministrativeAddress.Create("80", "Tỉnh Tây Ninh", "28165", "Xã Phước Lý", detail).Value;

    private static readonly Guid Species = Guid.NewGuid();
    private static readonly Guid Product = Guid.NewGuid();

    private static HouseholdProfile Profile(string? phone = null, string? email = null, string? gender = null)
        => new(phone, email, gender, null, null, null, null);

    // ---- Nhóm sản xuất ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public void AProductionGroup_NormalizesCodeNameAndStandard_AndKeepsTheUpperCaseCodeKey()
    {
        var group = ProductionGroup.Create(" nsx-pl06 ", "  Nhóm  SX   Rau ", "Trồng trọt", "vietgap", Species, Product, "  ", true, 106.1m, 11.3m, Address()).Value;

        group.Code.ShouldBe("nsx-pl06");
        group.CodeKey.ShouldBe("NSX-PL06");
        group.Name.ShouldBe("Nhóm SX Rau");
        group.Field.ShouldBe("CROP");
        group.Standard.ShouldBe("VIETGAP");
        group.PlantingAreaCode.ShouldBeNull("rỗng lưu null (NSX-BR-07)");
        group.IsActive.ShouldBeTrue();
    }

    [Fact]
    public void TheTwentyTwoStandards_AreAllAccepted_AndOthersAreNot_NSX_BR_12()
    {
        ProductionStandards.Choices.Codes.Count.ShouldBe(22);

        foreach (var code in ProductionStandards.Choices.Codes)
            ProductionGroup.Create("G", "N", "CROP", code, Species, Product, null, true, 0m, 0m, Address()).IsSuccess.ShouldBeTrue(code);

        ProductionGroup.Create("G", "N", "CROP", "ISO_9001", Species, Product, null, true, 0m, 0m, Address()).Error!.Code
            .ShouldBe("NONGNGHIEP.PRODUCTION_GROUP.STANDARD_INVALID");
    }

    [Theory]
    [InlineData(180.1, 11.3)]
    [InlineData(-180.1, 11.3)]
    [InlineData(106.1, 90.1)]
    [InlineData(106.1, -90.1)]
    public void ACoordinateOutsideTheRange_IsRefused_NSX_AC_02_7d(double longitude, double latitude)
    {
        var created = ProductionGroup.Create("G", "N", "CROP", "VIETGAP", Species, Product, null, true, (decimal)longitude, (decimal)latitude, Address());

        created.Error!.Code.ShouldBe("NONGNGHIEP.PRODUCTION_GROUP.COORDINATE_INVALID");
    }

    [Fact]
    public void TheBoundaryCoordinates_AreAccepted()
        => ProductionGroup.Create("G", "N", "CROP", "VIETGAP", Species, Product, null, true, -180m, 90m, Address()).IsSuccess.ShouldBeTrue();

    [Fact]
    public void TheAddressDetail_IsRequiredForAGroup_NSX_BR_11()
        => ProductionGroup.Create("G", "N", "CROP", "VIETGAP", Species, Product, null, true, 1m, 1m, Address(null)).Error!.Code
            .ShouldBe("NONGNGHIEP.PRODUCTION_GROUP.ADDRESS_DETAIL_REQUIRED");

    [Fact]
    public void UpdatingAGroup_NeverChangesTheCode_NSX_BR_02_AndAFailureChangesNothing()
    {
        var group = ProductionGroup.Create("NSX-1", "Tên cũ", "CROP", "VIETGAP", Species, Product, null, true, 1m, 1m, Address()).Value;

        group.Update("Tên mới", "CROP", "HACCP", Species, Product, "VUNG-1", false, 2m, 2m, Address("Ấp Mới"), false).IsSuccess.ShouldBeTrue();
        group.Code.ShouldBe("NSX-1");
        group.Name.ShouldBe("Tên mới");
        group.Standard.ShouldBe("HACCP");
        group.IsPublic.ShouldBeFalse();
        group.IsActive.ShouldBeFalse();

        group.Update("Tên hỏng", "CROP", "KHONG-CO", Species, Product, null, true, 3m, 3m, Address(), true).IsFailure.ShouldBeTrue();
        group.Name.ShouldBe("Tên mới", "thất bại thì không đổi gì");
        group.Longitude.ShouldBe(2m);
    }

    // ---- Nông hộ ----------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void AHousehold_NeedsAGroup_NH_BR_01()
        => Household.Create("NH-1", "Hộ A", Profile(), null, Address(), null).IsFailure.ShouldBeTrue();

    [Theory]
    [InlineData("0849510130", true)]
    [InlineData("12ab", false)]
    [InlineData("084951013", false)]
    [InlineData("1849510130", false)]
    [InlineData("08495101300", false)]
    public void ThePhone_IsTenDigitsStartingWithZero_WhenGiven_P1_Q26(string phone, bool valid)
    {
        var created = Household.Create("NH-1", "Hộ A", Profile(phone: phone), Guid.NewGuid(), Address(), null);

        created.IsSuccess.ShouldBe(valid);
        if (!valid)
            created.Error!.Code.ShouldBe("NONGNGHIEP.HOUSEHOLD.PHONE_INVALID");
    }

    [Fact]
    public void ThePhoneAndTheOtherProfileFields_AreOptional_NH_AC_02_5b()
    {
        var household = Household.Create("NH-1", "Hộ A", Profile(), Guid.NewGuid(), Address(null), null).Value;

        household.Phone.ShouldBeNull();
        household.Email.ShouldBeNull();
        household.Gender.ShouldBeNull();
        household.UserId.ShouldBeNull();
    }

    [Theory]
    [InlineData("Nam", "MALE")]
    [InlineData("nữ", "FEMALE")]
    [InlineData("FEMALE", "FEMALE")]
    public void TheGender_AcceptsTheCodeOrTheLabel_NH_AC_02_5c(string input, string expected)
        => Household.Create("NH-1", "Hộ A", Profile(gender: input), Guid.NewGuid(), Address(), null).Value.Gender.ShouldBe(expected);

    [Fact]
    public void AnUnknownGender_OrABrokenEmail_IsRefused()
    {
        Household.Create("NH-1", "Hộ A", Profile(gender: "Khác"), Guid.NewGuid(), Address(), null).Error!.Code.ShouldBe("NONGNGHIEP.HOUSEHOLD.GENDER_INVALID");
        Household.Create("NH-1", "Hộ A", Profile(email: "khong-phai-email"), Guid.NewGuid(), Address(), null).Error!.Code.ShouldBe("NONGNGHIEP.HOUSEHOLD.EMAIL_INVALID");
        Household.Create("NH-1", "Hộ A", Profile(email: "a@b.vn"), Guid.NewGuid(), Address(), null).IsSuccess.ShouldBeTrue();
    }

    [Fact]
    public void UpdatingOwnProfile_ChangesOnlyTheProfile_NeverTheCodeGroupAccountOrStatus_NH_AC_05_12()
    {
        var group = Guid.NewGuid();
        var user = Guid.NewGuid();
        var household = Household.Create("NH-1", "Tên cũ", Profile(), group, Address(), user).Value;

        household.UpdateOwnProfile("Tên mới", Profile(phone: "0849510130"), Address("Ấp Mới")).IsSuccess.ShouldBeTrue();

        household.Name.ShouldBe("Tên mới");
        household.Phone.ShouldBe("0849510130");
        household.Address.Detail.ShouldBe("Ấp Mới");
        household.Code.ShouldBe("NH-1");
        household.ProductionGroupId.ShouldBe(group);
        household.UserId.ShouldBe(user);
        household.IsActive.ShouldBeTrue();
    }

    [Fact]
    public void ARemovedHousehold_KeepsItsRecord_ButHasNoGroup_AndUpdateDemandsAGroupAgain_NH_AC_02_5d()
    {
        var household = Household.Create("NH-1", "Hộ A", Profile(), Guid.NewGuid(), Address(), null).Value;

        household.RemoveFromGroup();

        household.ProductionGroupId.ShouldBeNull();
        household.Update("NH-1", "Hộ A mới", Profile(), null, Address(), null, true).IsFailure.ShouldBeTrue("form Sửa buộc chọn nhóm");
        household.Update("NH-1", "Hộ A mới", Profile(), Guid.NewGuid(), Address(), null, true).IsSuccess.ShouldBeTrue();
    }

    // ---- Vườn -------------------------------------------------------------------------------------------------------------------------

    [Theory]
    [InlineData(1, "NH-0001.001")]
    [InlineData(12, "NH-0001.012")]
    [InlineData(1000, "NH-0001.1000")]
    public void ThePlotCode_IsTheHouseholdCodeAndAThreeDigitSequence_VAC_BR_04(int sequence, string expected)
        => Plot.BuildCode(" NH-0001 ", sequence).ShouldBe(expected);

    [Theory]
    [InlineData(0, false)]
    [InlineData(-1, false)]
    [InlineData(0.1234, true)]
    [InlineData(0.12345, false)]
    [InlineData(1.9, true)]
    public void TheArea_IsPositive_WithAtMostFourDecimals_VAC_BR_03(double area, bool valid)
        => Plot.IsValidArea((decimal)area).ShouldBe(valid);

    [Fact]
    public void TheCapacity_IsNotNegative_WithAtMostTwoDecimals()
    {
        Plot.IsValidCapacity(0m).ShouldBeTrue();
        Plot.IsValidCapacity(17.5m).ShouldBeTrue();
        Plot.IsValidCapacity(-0.01m).ShouldBeFalse();
        Plot.IsValidCapacity(1.234m).ShouldBeFalse();
    }

    [Fact]
    public void AProductionAreaLargerThanTheArea_IsRefused_VAC_BR_09()
    {
        var created = Plot.Create(Guid.NewGuid(), "NH-1", 1, "Vườn", Address(null), 2m, 2.5m, null, null, null);

        created.Error!.Code.ShouldBe("NONGNGHIEP.PLOT.PRODUCTION_AREA_EXCEEDS_AREA");
        Plot.Create(Guid.NewGuid(), "NH-1", 1, "Vườn", Address(null), 2m, 2m, null, null, null).IsSuccess.ShouldBeTrue();
    }

    [Fact]
    public void UpdatingAPlot_NeverChangesTheCodeOrTheOwner()
    {
        var owner = Guid.NewGuid();
        var plot = Plot.Create(owner, "NH-1", 3, "Vườn cũ", Address(), 1m, null, null, null, null).Value;

        plot.Update("Vườn mới", Address("Ấp Mới"), 2m, 1m, 15m, "Thuê lại", new DateOnly(2030, 12, 31), false).IsSuccess.ShouldBeTrue();

        plot.Code.ShouldBe("NH-1.003");
        plot.HouseholdId.ShouldBe(owner);
        plot.Name.ShouldBe("Vườn mới");
        plot.LeaseExpiresOn.ShouldBe(new DateOnly(2030, 12, 31));
        plot.IsActive.ShouldBeFalse();
    }

    // ---- Công thức số tổng hợp (P1-Q20) -----------------------------------------------------------------------------------------------

    [Fact]
    public void TheCapacity_IsTheAreaWeightedAverage_NH_AC_02_8()
    {
        // Một vườn 1 ha năng lực 10 và một vườn 3 ha năng lực 20 → 17,5.
        PlotTotals.Capacity(1m * 10m + 3m * 20m, 1m + 3m).ShouldBe(17.5m);
    }

    [Fact]
    public void WhenNoPlotHasACapacity_TheResultIsNull_MeaningUpdating_NSX_BR_06()
        => PlotTotals.Capacity(0m, 0m).ShouldBeNull();

    [Fact]
    public void TheCapacity_IsRoundedToTwoDecimals()
        => PlotTotals.Capacity(10m, 3m).ShouldBe(3.33m);

    // ---- Ban quản lý ------------------------------------------------------------------------------------------------------------------

    [Fact]
    public void ABoardMember_NeedsBothRoleFields_UpToOneHundredCharacters_BQL_BR_06()
    {
        var group = Guid.NewGuid();
        var household = Guid.NewGuid();

        ManagementBoardMember.Create(group, household, "Điều hành", "Trưởng nhóm").IsSuccess.ShouldBeTrue();
        ManagementBoardMember.Create(group, household, " ", "Trưởng nhóm").Error!.Code.ShouldBe("NONGNGHIEP.MANAGEMENT_BOARD.ROLE_INVALID");
        ManagementBoardMember.Create(group, household, "Điều hành", new string('a', 101)).IsFailure.ShouldBeTrue();
        ManagementBoardMember.Create(group, household, "Điều hành", new string('a', 100)).IsSuccess.ShouldBeTrue();
        ManagementBoardMember.Create(Guid.Empty, household, "A", "B").IsFailure.ShouldBeTrue();
    }

    [Fact]
    public void ChangingTheRole_KeepsThePersonAndTheGroup()
    {
        var group = Guid.NewGuid();
        var household = Guid.NewGuid();
        var member = ManagementBoardMember.Create(group, household, "Điều hành", "Phó nhóm").Value;

        member.SetRole("Điều hành", "Trưởng nhóm").IsSuccess.ShouldBeTrue();

        member.RoleName.ShouldBe("Trưởng nhóm");
        member.ProductionGroupId.ShouldBe(group);
        member.HouseholdId.ShouldBe(household);
    }
}
