using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Modules.NongNghiep.Application.Permissions;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Permissions;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Tenants;

// Nguồn seed của module Nông nghiệp cho đơn vị mới — seam ITenantSeedSource (docs/quy-uoc/be-architecture.md §1.1; ADR-0176 quyết định 2.3).
// CHỈ MỤC MENU: không seed vai trò cho tới khi spec đề xuất vai trò và người dùng chốt (ADR-0176 quyết định 2.3; spec/nong-nghiep/README.md §5,
// LTK-AC-01.5) — GetRoles, GetRolePermissions trả rỗng như nguồn của Core (luật S1).
//
// PHA 1: năm nhóm, mười sáu mục lá — khung menu ở docs/Design/Screens/44-nong-nghiep-khuon-man-danh-muc.md (mục *Khung menu Pha 1*). Mã mục
// `nong-nghiep-<tài nguyên>` cho mục lá, `nong-nghiep-<nhóm>` cho mục cha, nhãn `menu.<mã>`, mục lá gắn khoá `read` của màn (luật B39), `module_key` là
// NongNghiepPermissionCatalogSource.ModuleKey. Cây đúng MỘT cấp, mục cha không route và không khoá — được kéo vào khi có con hiện (schema-core.md §6.3).
// KHÔNG có mục menu cho `management-boards` (tab của chi tiết nhóm sản xuất), địa chỉ hành chính (không màn), loại tài khoản (đã bỏ).
// Tên nhóm là "Chờ duyệt" ở spec màn — mã nhóm không đổi sau khi đã dùng (schema-core.md §6.1 luật 3), nhãn đổi được ở bảng dịch.
// Thứ tự gốc 60–80: sau trang chủ (10), trước Quản trị (90). Icon lấy từ bảng Core (docs/Design/Icons.md §5), không thêm icon.
// Mục menu đổi sau lần seed đầu không tới đơn vị đã có: lệnh seed bỏ qua mã đã có.
public sealed class NongNghiepTenantSeedSource : ITenantSeedSource
{
    private const string AgriCatalog = "nong-nghiep-agri-catalog";
    private const string InputCatalog = "nong-nghiep-input-catalog";
    private const string DiseaseCatalog = "nong-nghiep-disease-catalog";
    private const string OtherCatalog = "nong-nghiep-other-catalog";
    private const string Production = "nong-nghiep-production";
    private const string ProcessRules = "nong-nghiep-process-rules";
    private const string Plans = "nong-nghiep-plans";
    private const string MaterialWarehouse = "nong-nghiep-material-warehouse";
    private const string ProduceWarehouse = "nong-nghiep-produce-warehouse";
    private const string Procurement = "nong-nghiep-procurement";
    private const string InternalControl = "nong-nghiep-internal-control";
    private const string Notices = "nong-nghiep-notices";

    public IReadOnlyCollection<SeedRole> GetRoles() => [];

    public IReadOnlyCollection<SeedRolePermission> GetRolePermissions() => [];

    public IReadOnlyCollection<SeedMenuItem> GetMenuItems() =>
    [
        Group(AgriCatalog, "folder", 60),
        Leaf("nong-nghiep-crop-groups", "tree", "/nong-nghiep/crop-groups", AgriCatalog, 10, NongNghiepPermissions.CropGroupsRead),
        Leaf("nong-nghiep-crop-species", "tags", "/nong-nghiep/crop-species", AgriCatalog, 20, NongNghiepPermissions.CropSpeciesRead),
        Leaf("nong-nghiep-agri-products", "product", "/nong-nghiep/agri-products", AgriCatalog, 30, NongNghiepPermissions.AgriProductsRead),

        Group(InputCatalog, "folder", 65),
        Leaf("nong-nghiep-crop-varieties", "tag", "/nong-nghiep/crop-varieties", InputCatalog, 10, NongNghiepPermissions.CropVarietiesRead),
        Leaf("nong-nghiep-active-ingredients", "puzzle", "/nong-nghiep/active-ingredients", InputCatalog, 20, NongNghiepPermissions.ActiveIngredientsRead),
        Leaf("nong-nghiep-pesticides", "shield", "/nong-nghiep/pesticides", InputCatalog, 30, NongNghiepPermissions.PesticidesRead),
        Leaf("nong-nghiep-fertilizers", "dimension", "/nong-nghiep/fertilizers", InputCatalog, 40, NongNghiepPermissions.FertilizersRead),
        Leaf("nong-nghiep-equipment", "wrench", "/nong-nghiep/equipment", InputCatalog, 50, NongNghiepPermissions.EquipmentRead),
        Leaf("nong-nghiep-input-suppliers", "building", "/nong-nghiep/input-suppliers", InputCatalog, 60, NongNghiepPermissions.InputSuppliersRead),

        Group(DiseaseCatalog, "folder", 70),
        Leaf("nong-nghiep-diseases", "electrocardiogram", "/nong-nghiep/diseases", DiseaseCatalog, 10, NongNghiepPermissions.DiseasesRead),
        Leaf("nong-nghiep-pathogens", "goal", "/nong-nghiep/pathogens", DiseaseCatalog, 20, NongNghiepPermissions.PathogensRead),
        Leaf("nong-nghiep-disease-locations", "map-fill", "/nong-nghiep/disease-locations", DiseaseCatalog, 30, NongNghiepPermissions.DiseaseLocationsRead),

        Group(OtherCatalog, "folder", 75),
        Leaf("nong-nghiep-price-bank", "money-bills", "/nong-nghiep/price-bank", OtherCatalog, 10, NongNghiepPermissions.PriceBankRead),

        Group(Production, "folder", 80),
        Leaf("nong-nghiep-production-groups", "people-connected", "/nong-nghiep/production-groups", Production, 10, NongNghiepPermissions.ProductionGroupsRead),
        Leaf("nong-nghiep-households", "business-card", "/nong-nghiep/households", Production, 20, NongNghiepPermissions.HouseholdsRead),
        Leaf("nong-nghiep-plots", "map-2", "/nong-nghiep/plots", Production, 30, NongNghiepPermissions.PlotsRead),

        // PHA 2 — khung menu ở docs/Design/Screens/52-nong-nghiep-pha2-khung-menu-khuon-chung.md (mục *Khung menu Pha 2*): hai nhóm mới *Quy trình, quy định* và *Kế hoạch*, và bốn mục thêm vào cuối nhóm
        // *Vận hành sản xuất* của pha 1 (sau *Vườn*, thứ tự 40–70). Icon lấy từ bảng Core (docs/Design/Icons.md §5.2), không thêm icon; nhãn `menu.<mã>` chờ bảng dịch của FE. Thứ tự gốc 82, 84: sau nhóm
        // *Vận hành sản xuất* (80), trước Quản trị (90) — spec màn chưa khai số, đây là mặc định của lượt nền pha 2.
        Group(ProcessRules, "folder", 82),
        Leaf("nong-nghiep-production-processes", "workflow-tasks", "/nong-nghiep/production-processes", ProcessRules, 10, NongNghiepPermissions.ProductionProcessesRead),
        Leaf("nong-nghiep-disease-regulations", "document-text", "/nong-nghiep/disease-regulations", ProcessRules, 20, NongNghiepPermissions.DiseaseRegulationsRead),

        Group(Plans, "folder", 84),
        Leaf("nong-nghiep-production-plans", "list", "/nong-nghiep/production-plans", Plans, 10, NongNghiepPermissions.ProductionPlansRead),
        Leaf("nong-nghiep-cost-plans", "wallet", "/nong-nghiep/cost-plans", Plans, 20, NongNghiepPermissions.CostPlansRead),

        Leaf("nong-nghiep-seasons", "appointment-2", "/nong-nghiep/seasons", Production, 40, NongNghiepPermissions.SeasonsRead),
        Leaf("nong-nghiep-tasks", "task", "/nong-nghiep/tasks", Production, 50, NongNghiepPermissions.TasksRead),
        Leaf("nong-nghiep-disease-diaries", "notes", "/nong-nghiep/disease-diaries", Production, 60, NongNghiepPermissions.DiseaseDiariesRead),
        Leaf("nong-nghiep-yield-forecasts", "trend-up", "/nong-nghiep/yield-forecasts", Production, 70, NongNghiepPermissions.YieldForecastsRead),

        // PHA 3 — nhóm *Kho vật tư* (thứ tự gốc 85: sau *Kế hoạch* 84, trước Quản trị 90) gồm tám mục lá theo thứ tự ở spec/nong-nghiep/README.md §3. Icon lấy từ bảng Core (docs/Design/Icons.md §5.2). Khung chi tiết do spec màn 61–65 của design-expert.
        Group(MaterialWarehouse, "folder", 85),
        Leaf("nong-nghiep-material-warehouse-config", "settings", "/nong-nghiep/material-warehouse-config", MaterialWarehouse, 10, NongNghiepPermissions.MaterialWarehouseConfigRead),
        Leaf("nong-nghiep-material-warehouses", "building", "/nong-nghiep/material-warehouses", MaterialWarehouse, 20, NongNghiepPermissions.MaterialWarehousesRead),
        Leaf("nong-nghiep-material-opening-stocks", "database", "/nong-nghiep/material-opening-stocks", MaterialWarehouse, 30, NongNghiepPermissions.MaterialOpeningStocksRead),
        Leaf("nong-nghiep-material-receipts", "receipt", "/nong-nghiep/material-receipts", MaterialWarehouse, 40, NongNghiepPermissions.MaterialReceiptsRead),
        Leaf("nong-nghiep-material-issues", "expense-report", "/nong-nghiep/material-issues", MaterialWarehouse, 50, NongNghiepPermissions.MaterialIssuesRead),
        Leaf("nong-nghiep-material-transfers", "journey-depart", "/nong-nghiep/material-transfers", MaterialWarehouse, 60, NongNghiepPermissions.MaterialTransfersRead),
        Leaf("nong-nghiep-material-stocktakes", "task", "/nong-nghiep/material-stocktakes", MaterialWarehouse, 70, NongNghiepPermissions.MaterialStocktakesRead),
        Leaf("nong-nghiep-material-requisitions", "list", "/nong-nghiep/material-requisitions", MaterialWarehouse, 80, NongNghiepPermissions.MaterialRequisitionsRead),

        // PHA 5 — nhóm *Kho nông sản* (docs/Design/Screens/70-nong-nghiep-pha5-khung-menu-kho-nong-san-cau-hinh-kho.md, mục *Khung menu Pha 5*): bảy mục lá cạnh nhóm *Kho vật tư*. Thứ tự gốc 87 (phiên chính đã hợp nhất: vật tư 85, thu mua 86, nông sản 87, kiểm soát 88, thông báo 89; bộ kiểm
        // thực đơn đòi thứ tự gốc không trùng, trước Quản trị 90). Danh mục Phân loại sản phẩm không có mục menu riêng (tab của màn cấu hình kho nông sản).
        Group(ProduceWarehouse, "folder", 87),
        Leaf("nong-nghiep-produce-warehouse-config", "settings", "/nong-nghiep/produce-warehouse-config", ProduceWarehouse, 10, NongNghiepPermissions.ProduceWarehouseConfigRead),
        Leaf("nong-nghiep-produce-warehouses", "building", "/nong-nghiep/produce-warehouses", ProduceWarehouse, 20, NongNghiepPermissions.ProduceWarehousesRead),
        Leaf("nong-nghiep-produce-opening-stocks", "table-view", "/nong-nghiep/produce-opening-stocks", ProduceWarehouse, 30, NongNghiepPermissions.ProduceOpeningStocksRead),
        Leaf("nong-nghiep-produce-receipts", "receipt", "/nong-nghiep/produce-receipts", ProduceWarehouse, 40, NongNghiepPermissions.ProduceReceiptsRead),
        Leaf("nong-nghiep-produce-issues", "expense-report", "/nong-nghiep/produce-issues", ProduceWarehouse, 50, NongNghiepPermissions.ProduceIssuesRead),
        Leaf("nong-nghiep-produce-transfers", "compare", "/nong-nghiep/produce-transfers", ProduceWarehouse, 60, NongNghiepPermissions.ProduceTransfersRead),
        Leaf("nong-nghiep-produce-stocktakes", "status-completed", "/nong-nghiep/produce-stocktakes", ProduceWarehouse, 70, NongNghiepPermissions.ProduceStocktakesRead),

        // PHA 4 (luồng C) — khung menu ở docs/Design/Screens/66-nong-nghiep-pha4-khung-menu-ke-hoach-thu-mua.md (mục *Khung menu Pha 4*): một nhóm *Thu mua, thu hoạch* bốn mục; Kế hoạch thu mua chỉ MỘT mục (không lặp ở nhóm
        // *Kế hoạch*). Thứ tự gốc 86: sau nhóm *Kho vật tư* (85), trước *Kho nông sản* (87).
        Group(Procurement, "folder", 86),
        Leaf("nong-nghiep-procurement-plans", "goal", "/nong-nghiep/procurement-plans", Procurement, 10, NongNghiepPermissions.ProcurementPlansRead),
        Leaf("nong-nghiep-harvests", "product", "/nong-nghiep/harvests", Procurement, 20, NongNghiepPermissions.HarvestsRead),
        Leaf("nong-nghiep-purchase-orders", "money-bills", "/nong-nghiep/purchase-orders", Procurement, 30, NongNghiepPermissions.PurchaseOrdersRead),
        Leaf("nong-nghiep-sale-requests", "tag", "/nong-nghiep/sale-requests", Procurement, 40, NongNghiepPermissions.SaleRequestsRead),

        // PHA 6 (luồng B) — khung menu ở docs/Design/Screens/74-nong-nghiep-nhom-cau-hoi-cau-hoi.md (mục *Khung menu Pha 6*): hai nhóm *Kiểm soát nội bộ* và *Thông báo*. *Thực hiện đánh giá* và Trang chủ không có
        // mục menu riêng (màn 76 — mở từ chi tiết kế hoạch). Thứ tự gốc 88, 89: sau các nhóm kho và thu mua (85–87), trước Quản trị (90).
        Group(InternalControl, "folder", 88),
        Leaf("nong-nghiep-question-groups", "tags", "/nong-nghiep/question-groups", InternalControl, 10, NongNghiepPermissions.QuestionGroupsRead),
        Leaf("nong-nghiep-questions", "form", "/nong-nghiep/questions", InternalControl, 20, NongNghiepPermissions.QuestionsRead),
        Leaf("nong-nghiep-question-sets", "document-text", "/nong-nghiep/question-sets", InternalControl, 30, NongNghiepPermissions.QuestionSetsRead),
        Leaf("nong-nghiep-control-plans", "employee-approvals", "/nong-nghiep/control-plans", InternalControl, 40, NongNghiepPermissions.ControlPlansRead),

        Group(Notices, "folder", 89),
        Leaf("nong-nghiep-system-notices", "paper-plane", "/nong-nghiep/system-notices", Notices, 10, NongNghiepPermissions.SystemNoticesRead),
        Leaf("nong-nghiep-notice-history", "history", "/nong-nghiep/notice-history", Notices, 20, NongNghiepPermissions.NoticeHistoryRead),
    ];

    private static SeedMenuItem Group(string code, string icon, int displayOrder) =>
        new(code, $"menu.{code}", icon, Route: null, ParentCode: null, displayOrder, RequiredPermissionCode: null,
            NongNghiepPermissionCatalogSource.ModuleKey);

    private static SeedMenuItem Leaf(string code, string icon, string route, string parentCode, int displayOrder, string readPermission) =>
        new(code, $"menu.{code}", icon, route, parentCode, displayOrder, readPermission, NongNghiepPermissionCatalogSource.ModuleKey);
}
