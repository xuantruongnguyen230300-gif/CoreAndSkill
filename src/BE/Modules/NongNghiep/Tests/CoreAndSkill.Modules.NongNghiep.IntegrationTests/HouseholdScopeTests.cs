using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests;

// ADR-0179 quyết định 7 — phần KHÔNG cần database: máy trạng thái của HouseholdScope (quyết định 2), bộ lọc `HouseholdScope` ở mức mô hình và mức dịch SQL
// (ca a, c), endpoint `me/household` ở mức handler. Phần chạy trên PostgreSQL thật (ca d): HouseholdScopeDatabaseTests.
public sealed class HouseholdScopeTests
{
    private static readonly Guid User = Guid.NewGuid();
    private static readonly Guid Household = Guid.NewGuid();
    private static readonly Guid Group = Guid.NewGuid();

    private static ICurrentUser Current(Guid? userId)
    {
        var current = Substitute.For<ICurrentUser>();
        current.UserId.Returns(userId);
        return current;
    }

    private static IHouseholdScopeSource SourceReturning(HouseholdScopeSnapshot? snapshot)
    {
        var source = Substitute.For<IHouseholdScopeSource>();
        source.FindByUserAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>()).Returns(snapshot);
        return source;
    }

    // ---- Máy trạng thái (quyết định 2) --------------------------------------------------------------------------------------------------

    [Fact]
    public void ReadingTheState_BeforeLoad_Throws_ClosedByDefault()
    {
        var scope = new HouseholdScope(Current(User), SourceReturning(null));

        scope.IsLoaded.ShouldBeFalse();
        Should.Throw<InvalidOperationException>(() => scope.IsRestricted).Message.ShouldContain("LoadAsync");
        Should.Throw<InvalidOperationException>(() => scope.HouseholdId);
        Should.Throw<InvalidOperationException>(() => scope.ProductionGroupId);
    }

    [Fact]
    public async Task NoUser_ASystemProcess_IsUnrestricted_WithoutQueryingTheSource()
    {
        var source = SourceReturning(new HouseholdScopeSnapshot(Household, Group));
        var scope = new HouseholdScope(Current(null), source);

        await scope.LoadAsync(CancellationToken.None);

        scope.IsLoaded.ShouldBeTrue();
        scope.IsRestricted.ShouldBeFalse();
        scope.HouseholdId.ShouldBeNull();
        scope.ProductionGroupId.ShouldBeNull();
        await source.DidNotReceive().FindByUserAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task AUserWithNoLinkedHousehold_IsUnrestricted_LikeStaff()
    {
        var scope = new HouseholdScope(Current(User), SourceReturning(null));

        await scope.LoadAsync(CancellationToken.None);

        scope.IsRestricted.ShouldBeFalse();
        scope.HouseholdId.ShouldBeNull();
    }

    [Fact]
    public async Task AUserLinkedToAHousehold_IsRestrictedToThatHouseholdAndItsGroup()
    {
        var source = SourceReturning(new HouseholdScopeSnapshot(Household, Group));
        var scope = new HouseholdScope(Current(User), source);

        await scope.LoadAsync(CancellationToken.None);

        scope.IsRestricted.ShouldBeTrue();
        scope.HouseholdId.ShouldBe(Household);
        scope.ProductionGroupId.ShouldBe(Group);
        await source.Received(1).FindByUserAsync(User, Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task LoadingTwice_InTheSameScope_QueriesOnce()
    {
        var source = SourceReturning(new HouseholdScopeSnapshot(Household, Group));
        var scope = new HouseholdScope(Current(User), source);

        await scope.LoadAsync(CancellationToken.None);
        await scope.LoadAsync(CancellationToken.None);

        await source.Received(1).FindByUserAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task WhenTheSourceThrows_TheScopeStaysUnloaded_NeverFallsOpenToUnrestricted()
    {
        var source = Substitute.For<IHouseholdScopeSource>();
        source.FindByUserAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>()).Returns<HouseholdScopeSnapshot?>(_ => throw new TimeoutException("db"));
        var scope = new HouseholdScope(Current(User), source);

        await Should.ThrowAsync<TimeoutException>(() => scope.LoadAsync(CancellationToken.None));

        scope.IsLoaded.ShouldBeFalse();
        Should.Throw<InvalidOperationException>(() => scope.IsRestricted);
    }

    // ---- Bộ lọc ở mức mô hình và mức dịch SQL --------------------------------------------------------------------------------------------

    private static CanaryDbContext Canary(IHouseholdScope scope, bool withLeak = false)
        => withLeak
            ? new CanaryLeakyDbContext(CanaryOptions.For("Host=localhost;Database=khong-ket-noi"), Scopes.Tenant(Guid.NewGuid()), scope)
            : new CanaryDbContext(CanaryOptions.For("Host=localhost;Database=khong-ket-noi"), Scopes.Tenant(Guid.NewGuid()), scope);

    [Fact]
    public void QueryingAFilteredEntity_BeforeTheScopeIsLoaded_Throws_CaseC()
    {
        using var db = Canary(Scopes.Unloaded());

        Should.Throw<InvalidOperationException>(() => db.Plots.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.Journals.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.Seasons.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.Households.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.Groups.ToQueryString());
    }

    [Fact]
    public void QueryingACatalog_BeforeTheScopeIsLoaded_DoesNotThrow_CatalogsCarryNoScopeFilter()
    {
        using var db = Canary(Scopes.Unloaded());

        Should.NotThrow(() => db.Catalogs.ToQueryString());
    }

    [Fact]
    public void WhenRestricted_TheSqlCarriesTheHouseholdCondition_OnEveryFilteredEntity()
    {
        using var db = Canary(Scopes.Restricted(Household, Group));

        db.Plots.ToQueryString().ShouldContain("household_id");
        db.Journals.ToQueryString().ShouldContain("household_id");
        db.Seasons.ToQueryString().ShouldContain("production_group_id");
        db.Households.ToQueryString().ShouldContain(".id");
        db.Catalogs.ToQueryString().ShouldNotContain("household");
    }

    [Fact]
    public void EveryMarkedEntityAndBothRoots_CarryTheNamedFilter_AndOthersDoNot()
    {
        using var db = Canary(Scopes.Unrestricted());

        foreach (var type in new[] { typeof(CanaryPlot), typeof(CanaryJournal), typeof(CanarySeason), typeof(CanaryHousehold), typeof(CanaryGroup) })
        {
            db.Model.FindEntityType(type)!.GetDeclaredQueryFilters().Select(f => f.Key).ShouldContain(HouseholdScopeFilters.FilterKey, type.Name);
        }

        // Khoá phải có ĐÚNG tên `HouseholdScope` để bỏ được bằng IgnoreQueryFilters(["HouseholdScope"]) mà không bỏ lọc đơn vị / xoá mềm.
        HouseholdScopeFilters.FilterKey.ShouldBe("HouseholdScope");
        db.Model.FindEntityType(typeof(CanaryPlot))!.GetDeclaredQueryFilters().Select(f => f.Key)
            .ShouldBe(["SoftDelete", "Tenant", "HouseholdScope"], ignoreOrder: true);

        db.Model.FindEntityType(typeof(CanaryCatalog))!.GetDeclaredQueryFilters().Select(f => f.Key)
            .ShouldNotContain(HouseholdScopeFilters.FilterKey);
    }

    private static NongNghiepDbContext RealContext(IHouseholdScope scope)
        => new(
            new DbContextOptionsBuilder<NongNghiepDbContext>().UseNpgsql("Host=localhost;Database=khong-ket-noi").UseSnakeCaseNamingConvention().Options,
            Scopes.Tenant(Guid.NewGuid()),
            scope);

    [Fact]
    public void TheRealModule_ModelBuilds_WithBothFiltersApplied_AndCarriesTheScopeFilterOnExactlyTheOrganizationEntities()
    {
        // NongNghiepDbContext dựng được với phạm vi chưa nạp: dựng model không đọc phạm vi.
        using var db = RealContext(Scopes.Unloaded());

        // Lượt Danh mục nuôi trồng: năm entity; lượt Danh mục vật tư thêm tám; lượt Danh mục dịch bệnh và Ngân hàng giá thêm năm; lượt Tổ chức sản xuất thêm bốn (nhóm sản xuất,
        // thành viên ban quản lý, nông hộ, vườn); lượt nền Pha 2 + Quy trình + Quy định thêm bốn (quy trình, phiên bản của quy trình, nút của cây, quy định dịch bệnh) — dữ liệu CHUNG của đơn vị,
        // không mang chủ thể nông hộ; lượt Mùa vụ thêm sáu (mùa vụ, vườn của mùa vụ, công việc, kế hoạch sản xuất, kế hoạch chi phí, dòng dự toán) — năm cái đầu mang chủ thể nhóm hay nông hộ;
        // lượt Công việc thêm ba (nhật ký dịch bệnh, kỳ dự báo sản lượng, số dự báo của nông hộ) — cả ba mang chủ thể (nông hộ, nhóm, nông hộ).
        // Danh mục (mười tám cái đầu), bốn entity chung của quy trình, quy định và dòng dự toán không có bộ lọc phạm vi.
        // Chặn dưới: luồng pha 3–5 thêm entity kho, luồng pha 6 thêm mười bốn entity Kiểm soát nội bộ và Thông báo (chỉ ControlPlanHousehold và ControlAssessment mang chủ thể nông hộ) — danh sách tuyệt đối do phiên chính chốt lúc hợp nhất.
        db.Model.GetEntityTypes().Select(t => t.ClrType.Name).ShouldBeSupersetOf(
        [
            "ActiveIngredient", "AgriProduct", "CostPlan", "CostPlanLine", "CropGroup", "CropSpecies", "CropSpeciesStage", "CropVariety", "Disease", "DiseaseDiary", "DiseaseLocation", "DiseaseRegulation", "DiseaseSpecies", "EquipmentItem", "Fertilizer",
            "FertilizerIngredient", "Household", "InputSupplier", "ManagementBoardMember", "Pathogen", "Pesticide", "PesticideIngredient", "PesticideTarget", "Plot", "PriceBankItem",
            "ProductionGroup", "ProductionPlan", "ProductionProcess", "ProductionProcessItem", "ProductionProcessVersion", "Season", "SeasonPlot", "SeasonTask", "YieldForecastEntry", "YieldForecastPeriod",
            "ControlAssessment", "ControlAssessmentAnswer", "ControlPlan", "ControlPlanAssessor", "ControlPlanHousehold", "NoticeLog", "Question", "QuestionGroup", "QuestionOption", "QuestionSet", "QuestionSetGroup", "QuestionSetItem", "SystemNotice", "SystemNoticeRecipient",
        ]);

        db.Model.GetEntityTypes()
            .Where(t => t.GetDeclaredQueryFilters().Any(f => f.Key == HouseholdScopeFilters.FilterKey))
            .Select(t => t.ClrType.Name).Order()
            .ShouldBeSupersetOf(["CostPlan", "DiseaseDiary", "Household", "ManagementBoardMember", "Plot", "ProductionGroup", "ProductionPlan", "Season", "SeasonPlot", "SeasonTask", "YieldForecastEntry", "YieldForecastPeriod", "ControlAssessment", "ControlPlanHousehold"]);
    }

    [Fact]
    public void QueryingTheRealFilteredEntities_BeforeTheScopeIsLoaded_Throws_CaseC_OnTheRealModel()
    {
        using var db = RealContext(Scopes.Unloaded());

        Should.Throw<InvalidOperationException>(() => db.Households.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.ProductionGroups.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.Plots.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.ManagementBoardMembers.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.SeasonTasks.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.DiseaseDiaries.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.YieldForecastPeriods.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.YieldForecastEntries.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.ControlPlanHouseholds.ToQueryString());
        Should.Throw<InvalidOperationException>(() => db.ControlAssessments.ToQueryString());
        Should.NotThrow(() => db.ControlPlans.ToQueryString());
        Should.NotThrow(() => db.CropSpecies.ToQueryString());
    }

    [Fact]
    public void WhenRestricted_TheRealSqlCarriesTheHouseholdOrGroupCondition()
    {
        using var db = RealContext(Scopes.Restricted(Household, Group));

        db.Plots.ToQueryString().ShouldContain("household_id");
        db.ManagementBoardMembers.ToQueryString().ShouldContain("household_id");
        db.SeasonTasks.ToQueryString().ShouldContain("household_id");
        db.DiseaseDiaries.ToQueryString().ShouldContain("household_id");
        db.YieldForecastEntries.ToQueryString().ShouldContain("household_id");
        db.YieldForecastPeriods.ToQueryString().ShouldContain(Group.ToString());
        db.Households.ToQueryString().ShouldContain(Household.ToString());
        db.ProductionGroups.ToQueryString().ShouldContain(Group.ToString());
    }

    // ---- Ca a — duyệt mô hình: entity có chủ thể nông hộ/nhóm phải mang interface và bộ lọc -----------------------------------------------------

    [Fact]
    public void CaseA_TheRealModuleModel_HasNoViolation()
    {
        using var db = new NongNghiepDbContext(
            new DbContextOptionsBuilder<NongNghiepDbContext>().UseNpgsql("Host=localhost;Database=khong-ket-noi").Options,
            Scopes.Tenant(Guid.NewGuid()),
            Scopes.Unloaded());

        // Bảng của pha sau quên interface thì ca này đỏ. Danh sách miễn của CHÍNH ca test, kèm lý do — hôm nay rỗng. Hai ca riêng: bảng nông hộ, bảng nhóm sản xuất.
        HouseholdScopeModelScanner.FindViolations(
            db.Model,
            exempt: [],
            householdRoots: [typeof(Domain.Households.Household)],
            productionGroupRoots: [typeof(Domain.ProductionGroups.ProductionGroup)]).ShouldBeEmpty();
    }

    [Fact]
    public void CaseA_Canary_TheScannerReallyScansEntities_AndAcceptsTheCorrectCanaryModel()
    {
        using var db = Canary(Scopes.Unrestricted());

        HouseholdScopeModelScanner.CountScannedEntities(db.Model).ShouldBeGreaterThanOrEqualTo(6, "T6: bộ dò phải thấy entity thật");
        HouseholdScopeModelScanner.FindViolations(
            db.Model, exempt: [], householdRoots: [typeof(CanaryHousehold)], productionGroupRoots: [typeof(CanaryGroup)]).ShouldBeEmpty();
    }

    [Fact]
    public void CaseA_Canary_TheScannerCatchesAnEntityThatHasHouseholdIdButForgotTheInterface()
    {
        using var db = Canary(Scopes.Unrestricted(), withLeak: true);

        var violations = HouseholdScopeModelScanner.FindViolations(
            db.Model, exempt: [], householdRoots: [typeof(CanaryHousehold)], productionGroupRoots: [typeof(CanaryGroup)]);

        violations.ShouldContain(v => v.Contains(nameof(CanaryLeakyEntity)) && v.Contains("IHouseholdOwned"));
    }

    [Fact]
    public void CaseA_Canary_AnEntityOnTheExemptList_IsNotReported()
    {
        using var db = Canary(Scopes.Unrestricted(), withLeak: true);

        HouseholdScopeModelScanner.FindViolations(
                db.Model, exempt: [typeof(CanaryLeakyEntity)], householdRoots: [typeof(CanaryHousehold)], productionGroupRoots: [typeof(CanaryGroup)])
            .ShouldBeEmpty();
    }

    // ---- `me/household` ở mức handler ----------------------------------------------------------------------------------------------------

    [Fact]
    public async Task MeHousehold_IsNull_WhenTheSessionIsNotRestricted()
    {
        var reader = Substitute.For<IMyHouseholdReader>();
        var handler = new GetMyHouseholdQueryHandler(Scopes.Unrestricted(), reader);

        var result = await handler.Handle(new GetMyHouseholdQuery(), CancellationToken.None);

        result.IsSuccess.ShouldBeTrue();
        result.Value.ShouldBeNull();
        await reader.DidNotReceive().FindAsync(Arg.Any<Guid>(), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task MeHousehold_ReadsTheProfileOfTheScopeHousehold_WhenRestricted()
    {
        var dto = new MyHouseholdDto(Household, "NH-1", "Nguyễn Văn A", Group, "Nhóm lúa");
        var reader = Substitute.For<IMyHouseholdReader>();
        reader.FindAsync(Household, Arg.Any<CancellationToken>()).Returns(dto);
        var handler = new GetMyHouseholdQueryHandler(Scopes.Restricted(Household, Group), reader);

        var result = await handler.Handle(new GetMyHouseholdQuery(), CancellationToken.None);

        result.Value.ShouldBe(dto);
    }

    [Fact]
    public async Task MeHousehold_WithAnUnloadedScope_Throws_ClosedByDefault()
    {
        var handler = new GetMyHouseholdQueryHandler(Scopes.Unloaded(), Substitute.For<IMyHouseholdReader>());

        await Should.ThrowAsync<InvalidOperationException>(() => handler.Handle(new GetMyHouseholdQuery(), CancellationToken.None));
    }
}
