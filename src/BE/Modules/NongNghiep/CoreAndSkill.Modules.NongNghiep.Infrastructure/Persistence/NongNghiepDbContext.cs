using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;
using CoreAndSkill.Modules.NongNghiep.Domain.Equipment;
using CoreAndSkill.Modules.NongNghiep.Domain.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Domain.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using CoreAndSkill.Modules.NongNghiep.Domain.YieldForecasts;
using CoreAndSkill.Modules.NongNghiep.Domain.ControlPlans;
using CoreAndSkill.Modules.NongNghiep.Domain.Notices;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Questions;
using CoreAndSkill.Modules.NongNghiep.Domain.QuestionSets;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

// DbContext của module — đăng ký qua AddModuleDbContext của Core.Infrastructure (luật B22, ADR-0166), KHÔNG tự AddDbContext.
// Không kế thừa IdentityDbContext. Bộ lọc đơn vị và xoá mềm dùng chung qua extension của Core
// (docs/quy-uoc/be-entity-domain.md §5.1); bộ lọc thứ ba `HouseholdScope` của module (ADR-0179 quyết định 4) khai SAU hai bộ lọc đó.
//
// Mỗi lượt tài nguyên thêm DbSet của bảng nó sở hữu: lượt Danh mục nuôi trồng thêm nhóm, loài (kèm giai đoạn), sản phẩm nông nghiệp, giống cây trồng; lượt Danh mục vật tư thêm
// hoạt chất, doanh nghiệp vật tư, thiết bị – dụng cụ, thuốc (kèm hai bảng con), phân bón (kèm bảng thành phần); lượt Tổ chức sản xuất thêm nhóm sản xuất, thành viên ban
// quản lý, nông hộ, vườn và truyền typeof(Household), typeof(ProductionGroup) vào hai tham số cuối của ApplyHouseholdScopeFilters (ADR-0179 quyết định 4.2: hai ca riêng).
//
// IHouseholdScope là scoped, nạp MỘT LẦN mỗi request ở NongNghiepControllerBase; DbContext chỉ ĐỌC trạng thái của nó.
public sealed class NongNghiepDbContext(
    DbContextOptions<NongNghiepDbContext> options,
    ITenantContext tenantContext,
    IHouseholdScope householdScope)
    : DbContext(options), ITenantFilteredContext, IHouseholdScopedContext
{
    public Guid? CurrentTenantId => tenantContext.TenantId;

    public DbSet<CropGroup> CropGroups => Set<CropGroup>();

    public DbSet<CropSpecies> CropSpecies => Set<CropSpecies>();

    public DbSet<CropSpeciesStage> CropSpeciesStages => Set<CropSpeciesStage>();

    public DbSet<AgriProduct> AgriProducts => Set<AgriProduct>();

    public DbSet<CropVariety> CropVarieties => Set<CropVariety>();

    // Danh mục vật tư: hoạt chất, doanh nghiệp vật tư, thiết bị – dụng cụ, thuốc bảo vệ thực vật (kèm hoạt chất, đối tượng phòng trừ), phân bón (kèm thành phần).
    public DbSet<ActiveIngredient> ActiveIngredients => Set<ActiveIngredient>();

    public DbSet<InputSupplier> InputSuppliers => Set<InputSupplier>();

    public DbSet<EquipmentItem> EquipmentItems => Set<EquipmentItem>();

    public DbSet<Pesticide> Pesticides => Set<Pesticide>();

    public DbSet<PesticideIngredient> PesticideIngredients => Set<PesticideIngredient>();

    public DbSet<PesticideTarget> PesticideTargets => Set<PesticideTarget>();

    public DbSet<Fertilizer> Fertilizers => Set<Fertilizer>();

    public DbSet<FertilizerIngredient> FertilizerIngredients => Set<FertilizerIngredient>();

    // Danh mục dịch bệnh, dịch hại: vị trí gây bệnh, tác nhân gây hại, dịch bệnh (kèm loài mắc bệnh). Ngân hàng giá: dòng giá đa hình theo nhóm vật tư.
    public DbSet<DiseaseLocation> DiseaseLocations => Set<DiseaseLocation>();

    public DbSet<Pathogen> Pathogens => Set<Pathogen>();

    public DbSet<Disease> Diseases => Set<Disease>();

    public DbSet<DiseaseSpecies> DiseaseSpecies => Set<DiseaseSpecies>();

    public DbSet<PriceBankItem> PriceBankItems => Set<PriceBankItem>();

    // Tổ chức sản xuất: nhóm sản xuất (gốc phạm vi nhóm), nông hộ (gốc phạm vi hộ), thành viên ban quản lý và vườn (IHouseholdOwned).
    public DbSet<ProductionGroup> ProductionGroups => Set<ProductionGroup>();

    public DbSet<ManagementBoardMember> ManagementBoardMembers => Set<ManagementBoardMember>();

    public DbSet<Household> Households => Set<Household>();

    public DbSet<Plot> Plots => Set<Plot>();

    // Pha 2 — Quy trình sản xuất (hàng đang soạn, phiên bản đã xuất bản, cây nút phẳng) và Quy định xử lý dịch bệnh. Cả hai là dữ liệu CHUNG của đơn vị: không cột nông hộ/nhóm nên không vào bộ lọc HouseholdScope.
    public DbSet<ProductionProcess> ProductionProcesses => Set<ProductionProcess>();

    public DbSet<ProductionProcessVersion> ProductionProcessVersions => Set<ProductionProcessVersion>();

    public DbSet<ProductionProcessItem> ProductionProcessItems => Set<ProductionProcessItem>();

    public DbSet<DiseaseRegulation> DiseaseRegulations => Set<DiseaseRegulation>();

    // Pha 2 — Mùa vụ (bản ghi cấp nhóm, IProductionGroupOwned), vườn của mùa vụ và công việc tối thiểu do Khởi chạy sinh (có chủ thể nông hộ, IHouseholdOwned), kế hoạch sản xuất và kế hoạch chi phí cấp nhóm
    // (kèm dòng dự toán). Bộ lọc HouseholdScope tự áp theo interface (ApplyHouseholdScopeFilters).
    public DbSet<Season> Seasons => Set<Season>();

    public DbSet<SeasonPlot> SeasonPlots => Set<SeasonPlot>();

    public DbSet<SeasonTask> SeasonTasks => Set<SeasonTask>();

    public DbSet<ProductionPlan> ProductionPlans => Set<ProductionPlan>();

    public DbSet<CostPlan> CostPlans => Set<CostPlan>();

    public DbSet<CostPlanLine> CostPlanLines => Set<CostPlanLine>();

    // Pha 2 — Nhật ký dịch bệnh (IHouseholdOwned), kỳ dự báo sản lượng (cấp nhóm, IProductionGroupOwned) và số dự báo của nông hộ (IHouseholdOwned).
    public DbSet<DiseaseDiary> DiseaseDiaries => Set<DiseaseDiary>();

    public DbSet<YieldForecastPeriod> YieldForecastPeriods => Set<YieldForecastPeriod>();

    public DbSet<YieldForecastEntry> YieldForecastEntries => Set<YieldForecastEntry>();

    // Pha 4 — Kế hoạch thu mua và đợt (cấp nhóm, IProductionGroupOwned), phiếu thu mua kèm dòng sản phẩm phụ và phiếu yêu cầu bán hàng (IHouseholdOwned). Bộ lọc HouseholdScope tự áp theo interface.
    public DbSet<ProcurementPlan> ProcurementPlans => Set<ProcurementPlan>();

    public DbSet<ProcurementPeriod> ProcurementPeriods => Set<ProcurementPeriod>();

    public DbSet<PurchaseOrder> PurchaseOrders => Set<PurchaseOrder>();

    public DbSet<PurchaseOrderSubProduct> PurchaseOrderSubProducts => Set<PurchaseOrderSubProduct>();

    public DbSet<SaleRequest> SaleRequests => Set<SaleRequest>();

    // Pha 6 (luồng B) — Nhóm câu hỏi, câu hỏi (kèm đáp án), bộ câu hỏi (kèm nhóm, câu), kế hoạch kiểm soát (kèm người phụ trách; nông hộ có chủ thể IHouseholdOwned), phiếu đánh giá (IHouseholdOwned, kèm dòng trả lời),
    // thông báo hệ thống (kèm người nhận) và lịch sử thông báo. Chỉ ControlPlanHousehold và ControlAssessment mang chủ thể nông hộ — bộ lọc HouseholdScope tự áp theo interface.
    public DbSet<QuestionGroup> QuestionGroups => Set<QuestionGroup>();

    public DbSet<Question> Questions => Set<Question>();

    public DbSet<QuestionOption> QuestionOptions => Set<QuestionOption>();

    public DbSet<QuestionSet> QuestionSets => Set<QuestionSet>();

    public DbSet<QuestionSetGroup> QuestionSetGroups => Set<QuestionSetGroup>();

    public DbSet<QuestionSetItem> QuestionSetItems => Set<QuestionSetItem>();

    public DbSet<ControlPlan> ControlPlans => Set<ControlPlan>();

    public DbSet<ControlPlanAssessor> ControlPlanAssessors => Set<ControlPlanAssessor>();

    public DbSet<ControlPlanHousehold> ControlPlanHouseholds => Set<ControlPlanHousehold>();

    public DbSet<ControlAssessment> ControlAssessments => Set<ControlAssessment>();

    public DbSet<ControlAssessmentAnswer> ControlAssessmentAnswers => Set<ControlAssessmentAnswer>();

    public DbSet<SystemNotice> SystemNotices => Set<SystemNotice>();

    public DbSet<SystemNoticeRecipient> SystemNoticeRecipients => Set<SystemNoticeRecipient>();

    public DbSet<NoticeLog> NoticeLogs => Set<NoticeLog>();

    // Pha 3 — lõi chứng từ kho dùng chung vật tư/nông sản (ADR-0180): kho (cấp nhóm, IProductionGroupOwned), cấu hình và khuôn số, bộ đếm, chứng từ kèm dòng, tồn hiện hành, sổ biến động (chỉ thêm), dấu chốt năm,
    // kiểm kê, tồn đầu kỳ; cộng phiếu yêu cầu cấp phát vật tư (cấp nông hộ, IHouseholdOwned).
    public DbSet<Warehouse> Warehouses => Set<Warehouse>();

    public DbSet<WarehouseConfig> WarehouseConfigs => Set<WarehouseConfig>();

    public DbSet<DocumentNumbering> DocumentNumberings => Set<DocumentNumbering>();

    public DbSet<DocumentSequence> DocumentSequences => Set<DocumentSequence>();

    public DbSet<StockDocument> StockDocuments => Set<StockDocument>();

    public DbSet<StockDocumentLine> StockDocumentLines => Set<StockDocumentLine>();

    public DbSet<StockBalance> StockBalances => Set<StockBalance>();

    public DbSet<StockLedgerEntry> StockLedgerEntries => Set<StockLedgerEntry>();

    public DbSet<FiscalYearClose> FiscalYearCloses => Set<FiscalYearClose>();

    public DbSet<Stocktake> Stocktakes => Set<Stocktake>();

    public DbSet<StocktakeLine> StocktakeLines => Set<StocktakeLine>();

    public DbSet<OpeningBalance> OpeningBalances => Set<OpeningBalance>();

    public DbSet<OpeningBalanceLine> OpeningBalanceLines => Set<OpeningBalanceLine>();

    public DbSet<MaterialRequisition> MaterialRequisitions => Set<MaterialRequisition>();

    public DbSet<MaterialRequisitionLine> MaterialRequisitionLines => Set<MaterialRequisitionLine>();

    // Pha 5 — danh mục Phân loại sản phẩm hai cấp của kho nông sản (chiều grade_id của tồn).
    public DbSet<ProductClassification> ProductClassifications => Set<ProductClassification>();

    // Ba thuộc tính dưới đọc MỖI LẦN truy vấn chạy; phạm vi chưa nạp thì ném (IHouseholdScope.IsRestricted).
    public bool HouseholdRestricted => householdScope.IsRestricted;

    public Guid? ScopeHouseholdId => householdScope.HouseholdId;

    public Guid? ScopeProductionGroupId => householdScope.ProductionGroupId;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.HasDefaultSchema(NongNghiepSchema.Name);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(NongNghiepDbContext).Assembly);

        modelBuilder.ApplyCoreQueryFilters(this); // PHẢI chạy SAU dòng trên
        modelBuilder.ApplyHouseholdScopeFilters(this, typeof(Household), typeof(ProductionGroup)); // SAU ApplyCoreQueryFilters — ADR-0179 quyết định 4.1, 4.2
        modelBuilder.ApplyBaseEntityColumnDefaults();
    }
}
