namespace CoreAndSkill.Modules.NongNghiep.Application.Permissions;

// Hằng số CHUỖI của khoá quyền do module Nông nghiệp khai — cùng khuôn CorePermissions của Core
// (docs/quy-uoc/be-api-controller.md §4.3). Mã khoá là `nong-nghiep.<tài nguyên>.<thao tác>`; một tài nguyên là MỘT MÀN HÌNH
// (ADR-0176 quyết định 2.1; ADR-0159 quyết định 1–3).
//
// PHA 1 (lượt nền, 2026-11-28): hằng số của MỌI màn trong spec pha 1 — thao tác lấy ở mục *Quyền* của từng
// spec/nong-nghiep/<menu>/business-rules.md. Cùng lúc có record trong NongNghiepPermissionCatalogSource và migration
// SeedKhoaQuyenNongNghiepPha1 (ADR-0176 quyết định 2.3, "khoá quyền theo pha"). Pha 2–6 thêm hằng số của pha đó ở đây, không sửa khối pha trước.
//
// PHA 2 (lượt nền, 2026-11-28): tám tài nguyên (spec/nong-nghiep/README.md §3, Pha 2), mỗi tài nguyên đúng các thao tác ở mục *Quyền* của spec của nó — thao tác riêng: `library` (quy trình),
// `update-status` (quy định dịch bệnh), `launch`, `transition`, `assign` (mùa vụ), `report`, `approve` (công việc), `report`, `close` (dự báo sản lượng). Migration SeedKhoaQuyenNongNghiepPha2, script 0007.
// PHA 3 (lượt kho vật tư, 2026-11-28): tám tài nguyên (spec/nong-nghiep/README.md §3, Pha 3), 35 khoá; thao tác riêng: `post` (ghi sổ chứng từ kho), `close` (chốt sổ tồn đầu kỳ), `carry-forward` (kết chuyển năm), `approve` (duyệt yêu cầu cấp phát).
// Migration SeedKhoaQuyenNongNghiepPha3, script 0011. Mỗi hằng số PHẢI khớp đúng chuỗi một dòng core.permission.code; đối chiếu hai chiều là luật B9, hiện do review canh —
// NongNghiepPermissionCatalogTests đối chiếu hằng số ↔ catalog ↔ script. `add-from-system` là thao tác riêng (khuôn `set-fee` của trung-tam).
public static class NongNghiepResourceKeys
{
    public const string CropGroups = "nong-nghiep.crop-groups";
    public const string CropSpecies = "nong-nghiep.crop-species";
    public const string AgriProducts = "nong-nghiep.agri-products";
    public const string CropVarieties = "nong-nghiep.crop-varieties";
    public const string ActiveIngredients = "nong-nghiep.active-ingredients";
    public const string Pesticides = "nong-nghiep.pesticides";
    public const string Fertilizers = "nong-nghiep.fertilizers";
    public const string Equipment = "nong-nghiep.equipment";
    public const string InputSuppliers = "nong-nghiep.input-suppliers";
    public const string Diseases = "nong-nghiep.diseases";
    public const string Pathogens = "nong-nghiep.pathogens";
    public const string DiseaseLocations = "nong-nghiep.disease-locations";
    public const string PriceBank = "nong-nghiep.price-bank";
    public const string ProductionGroups = "nong-nghiep.production-groups";
    public const string ManagementBoards = "nong-nghiep.management-boards";
    public const string Households = "nong-nghiep.households";
    public const string Plots = "nong-nghiep.plots";
    public const string ProductionProcesses = "nong-nghiep.production-processes";
    public const string DiseaseRegulations = "nong-nghiep.disease-regulations";
    public const string Seasons = "nong-nghiep.seasons";
    public const string ProductionPlans = "nong-nghiep.production-plans";
    public const string CostPlans = "nong-nghiep.cost-plans";
    public const string Tasks = "nong-nghiep.tasks";
    public const string DiseaseDiaries = "nong-nghiep.disease-diaries";
    public const string YieldForecasts = "nong-nghiep.yield-forecasts";
    public const string MaterialWarehouseConfig = "nong-nghiep.material-warehouse-config";
    public const string MaterialWarehouses = "nong-nghiep.material-warehouses";
    public const string MaterialOpeningStocks = "nong-nghiep.material-opening-stocks";
    public const string MaterialReceipts = "nong-nghiep.material-receipts";
    public const string MaterialIssues = "nong-nghiep.material-issues";
    public const string MaterialTransfers = "nong-nghiep.material-transfers";
    public const string MaterialStocktakes = "nong-nghiep.material-stocktakes";
    public const string MaterialRequisitions = "nong-nghiep.material-requisitions";

    // PHA 4 (luồng C, 2026-11-29): bốn tài nguyên của spec pha 4 (thu mua, thu hoạch), script 0021, migration SeedKhoaQuyenNongNghiepPha4. `harvests` chỉ có `read` — bản đầu thu hoạch CHỈ XEM (P4-Q07),
    // khoá create/update/delete của spec chưa seed vì chưa có lệnh ghi nào.
    public const string ProcurementPlans = "nong-nghiep.procurement-plans";
    public const string Harvests = "nong-nghiep.harvests";
    public const string PurchaseOrders = "nong-nghiep.purchase-orders";
    public const string SaleRequests = "nong-nghiep.sale-requests";

    // PHA 6 (luồng B, 2026-11-28): bảy tài nguyên của spec pha 6 (trừ trang chủ), script 0016, migration SeedKhoaQuyenNongNghiepPha6.
    public const string QuestionGroups = "nong-nghiep.question-groups";
    public const string Questions = "nong-nghiep.questions";
    public const string QuestionSets = "nong-nghiep.question-sets";
    public const string ControlPlans = "nong-nghiep.control-plans";
    public const string ControlAssessments = "nong-nghiep.control-assessments";
    public const string SystemNotices = "nong-nghiep.system-notices";
    public const string NoticeHistory = "nong-nghiep.notice-history";

    // PHA 5 (luồng kho nông sản, 2026-11-29): tám tài nguyên — bảy menu kho nông sản và danh mục Phân loại sản phẩm (khoá `classification`, spec nong-san-cau-hinh-kho §4), 37 khoá, script 0026, migration SeedKhoaQuyenNongNghiepPha5.
    // Thao tác riêng: `post` (ghi sổ), `close` (chốt sổ tồn đầu kỳ), `carry-forward` (chốt sổ năm), `receive-approve` (kho nhận duyệt, từ chối phiếu nhập chờ duyệt). display_order tài nguyên 900–970.
    public const string ProduceWarehouseConfig = "nong-nghiep.produce-warehouse-config";
    public const string ProduceWarehouses = "nong-nghiep.produce-warehouses";
    public const string ProduceOpeningStocks = "nong-nghiep.produce-opening-stocks";
    public const string ProduceReceipts = "nong-nghiep.produce-receipts";
    public const string ProduceIssues = "nong-nghiep.produce-issues";
    public const string ProduceTransfers = "nong-nghiep.produce-transfers";
    public const string ProduceStocktakes = "nong-nghiep.produce-stocktakes";
    public const string Classification = "nong-nghiep.classification";
}

public static class NongNghiepPermissions
{
    public const string CropGroupsRead = "nong-nghiep.crop-groups.read";
    public const string CropGroupsCreate = "nong-nghiep.crop-groups.create";
    public const string CropGroupsUpdate = "nong-nghiep.crop-groups.update";
    public const string CropGroupsDelete = "nong-nghiep.crop-groups.delete";
    public const string CropGroupsExport = "nong-nghiep.crop-groups.export";
    public const string CropGroupsAddFromSystem = "nong-nghiep.crop-groups.add-from-system";
    public const string CropSpeciesRead = "nong-nghiep.crop-species.read";
    public const string CropSpeciesCreate = "nong-nghiep.crop-species.create";
    public const string CropSpeciesUpdate = "nong-nghiep.crop-species.update";
    public const string CropSpeciesDelete = "nong-nghiep.crop-species.delete";
    public const string CropSpeciesImport = "nong-nghiep.crop-species.import";
    public const string CropSpeciesExport = "nong-nghiep.crop-species.export";
    public const string CropSpeciesAddFromSystem = "nong-nghiep.crop-species.add-from-system";
    public const string AgriProductsRead = "nong-nghiep.agri-products.read";
    public const string AgriProductsCreate = "nong-nghiep.agri-products.create";
    public const string AgriProductsUpdate = "nong-nghiep.agri-products.update";
    public const string AgriProductsDelete = "nong-nghiep.agri-products.delete";
    public const string AgriProductsImport = "nong-nghiep.agri-products.import";
    public const string AgriProductsExport = "nong-nghiep.agri-products.export";
    public const string AgriProductsAddFromSystem = "nong-nghiep.agri-products.add-from-system";
    public const string CropVarietiesRead = "nong-nghiep.crop-varieties.read";
    public const string CropVarietiesCreate = "nong-nghiep.crop-varieties.create";
    public const string CropVarietiesUpdate = "nong-nghiep.crop-varieties.update";
    public const string CropVarietiesDelete = "nong-nghiep.crop-varieties.delete";
    public const string CropVarietiesImport = "nong-nghiep.crop-varieties.import";
    public const string CropVarietiesExport = "nong-nghiep.crop-varieties.export";
    public const string CropVarietiesAddFromSystem = "nong-nghiep.crop-varieties.add-from-system";
    public const string ActiveIngredientsRead = "nong-nghiep.active-ingredients.read";
    public const string ActiveIngredientsCreate = "nong-nghiep.active-ingredients.create";
    public const string ActiveIngredientsUpdate = "nong-nghiep.active-ingredients.update";
    public const string ActiveIngredientsDelete = "nong-nghiep.active-ingredients.delete";
    public const string ActiveIngredientsImport = "nong-nghiep.active-ingredients.import";
    public const string ActiveIngredientsExport = "nong-nghiep.active-ingredients.export";
    public const string ActiveIngredientsAddFromSystem = "nong-nghiep.active-ingredients.add-from-system";
    public const string PesticidesRead = "nong-nghiep.pesticides.read";
    public const string PesticidesCreate = "nong-nghiep.pesticides.create";
    public const string PesticidesUpdate = "nong-nghiep.pesticides.update";
    public const string PesticidesDelete = "nong-nghiep.pesticides.delete";
    public const string PesticidesImport = "nong-nghiep.pesticides.import";
    public const string PesticidesExport = "nong-nghiep.pesticides.export";
    public const string PesticidesAddFromSystem = "nong-nghiep.pesticides.add-from-system";
    public const string FertilizersRead = "nong-nghiep.fertilizers.read";
    public const string FertilizersCreate = "nong-nghiep.fertilizers.create";
    public const string FertilizersUpdate = "nong-nghiep.fertilizers.update";
    public const string FertilizersDelete = "nong-nghiep.fertilizers.delete";
    public const string FertilizersImport = "nong-nghiep.fertilizers.import";
    public const string FertilizersExport = "nong-nghiep.fertilizers.export";
    public const string FertilizersAddFromSystem = "nong-nghiep.fertilizers.add-from-system";
    public const string EquipmentRead = "nong-nghiep.equipment.read";
    public const string EquipmentCreate = "nong-nghiep.equipment.create";
    public const string EquipmentUpdate = "nong-nghiep.equipment.update";
    public const string EquipmentDelete = "nong-nghiep.equipment.delete";
    public const string EquipmentImport = "nong-nghiep.equipment.import";
    public const string EquipmentExport = "nong-nghiep.equipment.export";
    public const string EquipmentAddFromSystem = "nong-nghiep.equipment.add-from-system";
    public const string InputSuppliersRead = "nong-nghiep.input-suppliers.read";
    public const string InputSuppliersCreate = "nong-nghiep.input-suppliers.create";
    public const string InputSuppliersUpdate = "nong-nghiep.input-suppliers.update";
    public const string InputSuppliersDelete = "nong-nghiep.input-suppliers.delete";
    public const string DiseasesRead = "nong-nghiep.diseases.read";
    public const string DiseasesCreate = "nong-nghiep.diseases.create";
    public const string DiseasesUpdate = "nong-nghiep.diseases.update";
    public const string DiseasesDelete = "nong-nghiep.diseases.delete";
    public const string DiseasesImport = "nong-nghiep.diseases.import";
    public const string DiseasesExport = "nong-nghiep.diseases.export";
    public const string DiseasesAddFromSystem = "nong-nghiep.diseases.add-from-system";
    public const string PathogensRead = "nong-nghiep.pathogens.read";
    public const string PathogensCreate = "nong-nghiep.pathogens.create";
    public const string PathogensUpdate = "nong-nghiep.pathogens.update";
    public const string PathogensDelete = "nong-nghiep.pathogens.delete";
    public const string PathogensImport = "nong-nghiep.pathogens.import";
    public const string PathogensExport = "nong-nghiep.pathogens.export";
    public const string PathogensAddFromSystem = "nong-nghiep.pathogens.add-from-system";
    public const string DiseaseLocationsRead = "nong-nghiep.disease-locations.read";
    public const string DiseaseLocationsCreate = "nong-nghiep.disease-locations.create";
    public const string DiseaseLocationsUpdate = "nong-nghiep.disease-locations.update";
    public const string DiseaseLocationsDelete = "nong-nghiep.disease-locations.delete";
    public const string DiseaseLocationsImport = "nong-nghiep.disease-locations.import";
    public const string DiseaseLocationsExport = "nong-nghiep.disease-locations.export";
    public const string DiseaseLocationsAddFromSystem = "nong-nghiep.disease-locations.add-from-system";
    public const string PriceBankRead = "nong-nghiep.price-bank.read";
    public const string PriceBankCreate = "nong-nghiep.price-bank.create";
    public const string PriceBankUpdate = "nong-nghiep.price-bank.update";
    public const string PriceBankDelete = "nong-nghiep.price-bank.delete";
    public const string PriceBankImport = "nong-nghiep.price-bank.import";
    public const string PriceBankExport = "nong-nghiep.price-bank.export";
    public const string ProductionGroupsRead = "nong-nghiep.production-groups.read";
    public const string ProductionGroupsCreate = "nong-nghiep.production-groups.create";
    public const string ProductionGroupsUpdate = "nong-nghiep.production-groups.update";
    public const string ProductionGroupsDelete = "nong-nghiep.production-groups.delete";
    public const string ManagementBoardsRead = "nong-nghiep.management-boards.read";
    public const string ManagementBoardsCreate = "nong-nghiep.management-boards.create";
    public const string ManagementBoardsUpdate = "nong-nghiep.management-boards.update";
    public const string ManagementBoardsDelete = "nong-nghiep.management-boards.delete";
    public const string HouseholdsRead = "nong-nghiep.households.read";
    public const string HouseholdsCreate = "nong-nghiep.households.create";
    public const string HouseholdsUpdate = "nong-nghiep.households.update";
    public const string HouseholdsDelete = "nong-nghiep.households.delete";
    public const string HouseholdsExport = "nong-nghiep.households.export";
    public const string PlotsRead = "nong-nghiep.plots.read";
    public const string PlotsCreate = "nong-nghiep.plots.create";
    public const string PlotsUpdate = "nong-nghiep.plots.update";
    public const string PlotsDelete = "nong-nghiep.plots.delete";
    public const string ProductionProcessesRead = "nong-nghiep.production-processes.read";
    public const string ProductionProcessesCreate = "nong-nghiep.production-processes.create";
    public const string ProductionProcessesUpdate = "nong-nghiep.production-processes.update";
    public const string ProductionProcessesDelete = "nong-nghiep.production-processes.delete";
    public const string ProductionProcessesLibrary = "nong-nghiep.production-processes.library";
    public const string DiseaseRegulationsRead = "nong-nghiep.disease-regulations.read";
    public const string DiseaseRegulationsCreate = "nong-nghiep.disease-regulations.create";
    public const string DiseaseRegulationsUpdate = "nong-nghiep.disease-regulations.update";
    public const string DiseaseRegulationsUpdateStatus = "nong-nghiep.disease-regulations.update-status";
    public const string DiseaseRegulationsDelete = "nong-nghiep.disease-regulations.delete";
    public const string SeasonsRead = "nong-nghiep.seasons.read";
    public const string SeasonsCreate = "nong-nghiep.seasons.create";
    public const string SeasonsUpdate = "nong-nghiep.seasons.update";
    public const string SeasonsDelete = "nong-nghiep.seasons.delete";
    public const string SeasonsLaunch = "nong-nghiep.seasons.launch";
    public const string SeasonsTransition = "nong-nghiep.seasons.transition";
    public const string SeasonsAssign = "nong-nghiep.seasons.assign";
    public const string ProductionPlansRead = "nong-nghiep.production-plans.read";
    public const string CostPlansRead = "nong-nghiep.cost-plans.read";
    public const string TasksRead = "nong-nghiep.tasks.read";
    public const string TasksCreate = "nong-nghiep.tasks.create";
    public const string TasksUpdate = "nong-nghiep.tasks.update";
    public const string TasksReport = "nong-nghiep.tasks.report";
    public const string TasksApprove = "nong-nghiep.tasks.approve";
    public const string DiseaseDiariesRead = "nong-nghiep.disease-diaries.read";
    public const string DiseaseDiariesCreate = "nong-nghiep.disease-diaries.create";
    public const string YieldForecastsRead = "nong-nghiep.yield-forecasts.read";
    public const string YieldForecastsCreate = "nong-nghiep.yield-forecasts.create";
    public const string YieldForecastsUpdate = "nong-nghiep.yield-forecasts.update";
    public const string YieldForecastsReport = "nong-nghiep.yield-forecasts.report";
    public const string YieldForecastsClose = "nong-nghiep.yield-forecasts.close";
    public const string MaterialWarehouseConfigRead = "nong-nghiep.material-warehouse-config.read";
    public const string MaterialWarehouseConfigUpdate = "nong-nghiep.material-warehouse-config.update";
    public const string MaterialWarehousesRead = "nong-nghiep.material-warehouses.read";
    public const string MaterialWarehousesCreate = "nong-nghiep.material-warehouses.create";
    public const string MaterialWarehousesUpdate = "nong-nghiep.material-warehouses.update";
    public const string MaterialWarehousesDelete = "nong-nghiep.material-warehouses.delete";
    public const string MaterialOpeningStocksRead = "nong-nghiep.material-opening-stocks.read";
    public const string MaterialOpeningStocksCreate = "nong-nghiep.material-opening-stocks.create";
    public const string MaterialOpeningStocksUpdate = "nong-nghiep.material-opening-stocks.update";
    public const string MaterialOpeningStocksDelete = "nong-nghiep.material-opening-stocks.delete";
    public const string MaterialOpeningStocksClose = "nong-nghiep.material-opening-stocks.close";
    public const string MaterialOpeningStocksCarryForward = "nong-nghiep.material-opening-stocks.carry-forward";
    public const string MaterialReceiptsRead = "nong-nghiep.material-receipts.read";
    public const string MaterialReceiptsCreate = "nong-nghiep.material-receipts.create";
    public const string MaterialReceiptsUpdate = "nong-nghiep.material-receipts.update";
    public const string MaterialReceiptsDelete = "nong-nghiep.material-receipts.delete";
    public const string MaterialReceiptsPost = "nong-nghiep.material-receipts.post";
    public const string MaterialIssuesRead = "nong-nghiep.material-issues.read";
    public const string MaterialIssuesCreate = "nong-nghiep.material-issues.create";
    public const string MaterialIssuesUpdate = "nong-nghiep.material-issues.update";
    public const string MaterialIssuesDelete = "nong-nghiep.material-issues.delete";
    public const string MaterialIssuesPost = "nong-nghiep.material-issues.post";
    public const string MaterialTransfersRead = "nong-nghiep.material-transfers.read";
    public const string MaterialTransfersCreate = "nong-nghiep.material-transfers.create";
    public const string MaterialTransfersUpdate = "nong-nghiep.material-transfers.update";
    public const string MaterialTransfersDelete = "nong-nghiep.material-transfers.delete";
    public const string MaterialTransfersPost = "nong-nghiep.material-transfers.post";
    public const string MaterialStocktakesRead = "nong-nghiep.material-stocktakes.read";
    public const string MaterialStocktakesCreate = "nong-nghiep.material-stocktakes.create";
    public const string MaterialStocktakesUpdate = "nong-nghiep.material-stocktakes.update";
    public const string MaterialStocktakesDelete = "nong-nghiep.material-stocktakes.delete";
    public const string MaterialStocktakesPost = "nong-nghiep.material-stocktakes.post";
    public const string MaterialRequisitionsRead = "nong-nghiep.material-requisitions.read";
    public const string MaterialRequisitionsCreate = "nong-nghiep.material-requisitions.create";
    public const string MaterialRequisitionsApprove = "nong-nghiep.material-requisitions.approve";

    // PHA 4 (luồng C) — thao tác riêng: `confirm` (chốt, hoàn thành kế hoạch thu mua; xác nhận, từ chối yêu cầu bán hàng), `complete` (hoàn thành phiếu thu mua).
    public const string ProcurementPlansRead = "nong-nghiep.procurement-plans.read";
    public const string ProcurementPlansCreate = "nong-nghiep.procurement-plans.create";
    public const string ProcurementPlansUpdate = "nong-nghiep.procurement-plans.update";
    public const string ProcurementPlansDelete = "nong-nghiep.procurement-plans.delete";
    public const string ProcurementPlansConfirm = "nong-nghiep.procurement-plans.confirm";
    public const string ProcurementPlansExport = "nong-nghiep.procurement-plans.export";
    public const string HarvestsRead = "nong-nghiep.harvests.read";
    public const string PurchaseOrdersRead = "nong-nghiep.purchase-orders.read";
    public const string PurchaseOrdersCreate = "nong-nghiep.purchase-orders.create";
    public const string PurchaseOrdersUpdate = "nong-nghiep.purchase-orders.update";
    public const string PurchaseOrdersDelete = "nong-nghiep.purchase-orders.delete";
    public const string PurchaseOrdersComplete = "nong-nghiep.purchase-orders.complete";
    public const string PurchaseOrdersExport = "nong-nghiep.purchase-orders.export";
    public const string SaleRequestsRead = "nong-nghiep.sale-requests.read";
    public const string SaleRequestsCreate = "nong-nghiep.sale-requests.create";
    public const string SaleRequestsConfirm = "nong-nghiep.sale-requests.confirm";

    // PHA 6 — thao tác riêng: `lock`, `cancel` (kế hoạch kiểm soát), `perform` (thực hiện đánh giá), `send` (thông báo hệ thống).
    public const string QuestionGroupsRead = "nong-nghiep.question-groups.read";
    public const string QuestionGroupsCreate = "nong-nghiep.question-groups.create";
    public const string QuestionGroupsUpdate = "nong-nghiep.question-groups.update";
    public const string QuestionGroupsDelete = "nong-nghiep.question-groups.delete";
    public const string QuestionsRead = "nong-nghiep.questions.read";
    public const string QuestionsCreate = "nong-nghiep.questions.create";
    public const string QuestionsUpdate = "nong-nghiep.questions.update";
    public const string QuestionsDelete = "nong-nghiep.questions.delete";
    public const string QuestionsImport = "nong-nghiep.questions.import";
    public const string QuestionsExport = "nong-nghiep.questions.export";
    public const string QuestionSetsRead = "nong-nghiep.question-sets.read";
    public const string QuestionSetsCreate = "nong-nghiep.question-sets.create";
    public const string QuestionSetsUpdate = "nong-nghiep.question-sets.update";
    public const string QuestionSetsDelete = "nong-nghiep.question-sets.delete";
    public const string QuestionSetsExport = "nong-nghiep.question-sets.export";
    public const string ControlPlansRead = "nong-nghiep.control-plans.read";
    public const string ControlPlansCreate = "nong-nghiep.control-plans.create";
    public const string ControlPlansUpdate = "nong-nghiep.control-plans.update";
    public const string ControlPlansDelete = "nong-nghiep.control-plans.delete";
    public const string ControlPlansLock = "nong-nghiep.control-plans.lock";
    public const string ControlPlansCancel = "nong-nghiep.control-plans.cancel";
    public const string ControlAssessmentsRead = "nong-nghiep.control-assessments.read";
    public const string ControlAssessmentsPerform = "nong-nghiep.control-assessments.perform";
    public const string SystemNoticesRead = "nong-nghiep.system-notices.read";
    public const string SystemNoticesCreate = "nong-nghiep.system-notices.create";
    public const string SystemNoticesUpdate = "nong-nghiep.system-notices.update";
    public const string SystemNoticesDelete = "nong-nghiep.system-notices.delete";
    public const string SystemNoticesSend = "nong-nghiep.system-notices.send";
    public const string NoticeHistoryRead = "nong-nghiep.notice-history.read";

    // PHA 5 — kho nông sản.
    public const string ProduceWarehouseConfigRead = "nong-nghiep.produce-warehouse-config.read";
    public const string ProduceWarehouseConfigUpdate = "nong-nghiep.produce-warehouse-config.update";
    public const string ProduceWarehousesRead = "nong-nghiep.produce-warehouses.read";
    public const string ProduceWarehousesCreate = "nong-nghiep.produce-warehouses.create";
    public const string ProduceWarehousesUpdate = "nong-nghiep.produce-warehouses.update";
    public const string ProduceWarehousesDelete = "nong-nghiep.produce-warehouses.delete";
    public const string ProduceOpeningStocksRead = "nong-nghiep.produce-opening-stocks.read";
    public const string ProduceOpeningStocksCreate = "nong-nghiep.produce-opening-stocks.create";
    public const string ProduceOpeningStocksUpdate = "nong-nghiep.produce-opening-stocks.update";
    public const string ProduceOpeningStocksDelete = "nong-nghiep.produce-opening-stocks.delete";
    public const string ProduceOpeningStocksClose = "nong-nghiep.produce-opening-stocks.close";
    public const string ProduceOpeningStocksCarryForward = "nong-nghiep.produce-opening-stocks.carry-forward";
    public const string ProduceReceiptsRead = "nong-nghiep.produce-receipts.read";
    public const string ProduceReceiptsCreate = "nong-nghiep.produce-receipts.create";
    public const string ProduceReceiptsUpdate = "nong-nghiep.produce-receipts.update";
    public const string ProduceReceiptsDelete = "nong-nghiep.produce-receipts.delete";
    public const string ProduceReceiptsPost = "nong-nghiep.produce-receipts.post";
    public const string ProduceReceiptsReceiveApprove = "nong-nghiep.produce-receipts.receive-approve";
    public const string ProduceIssuesRead = "nong-nghiep.produce-issues.read";
    public const string ProduceIssuesCreate = "nong-nghiep.produce-issues.create";
    public const string ProduceIssuesUpdate = "nong-nghiep.produce-issues.update";
    public const string ProduceIssuesDelete = "nong-nghiep.produce-issues.delete";
    public const string ProduceIssuesPost = "nong-nghiep.produce-issues.post";
    public const string ProduceTransfersRead = "nong-nghiep.produce-transfers.read";
    public const string ProduceTransfersCreate = "nong-nghiep.produce-transfers.create";
    public const string ProduceTransfersUpdate = "nong-nghiep.produce-transfers.update";
    public const string ProduceTransfersDelete = "nong-nghiep.produce-transfers.delete";
    public const string ProduceTransfersPost = "nong-nghiep.produce-transfers.post";
    public const string ProduceStocktakesRead = "nong-nghiep.produce-stocktakes.read";
    public const string ProduceStocktakesCreate = "nong-nghiep.produce-stocktakes.create";
    public const string ProduceStocktakesUpdate = "nong-nghiep.produce-stocktakes.update";
    public const string ProduceStocktakesDelete = "nong-nghiep.produce-stocktakes.delete";
    public const string ProduceStocktakesPost = "nong-nghiep.produce-stocktakes.post";
    public const string ClassificationRead = "nong-nghiep.classification.read";
    public const string ClassificationCreate = "nong-nghiep.classification.create";
    public const string ClassificationUpdate = "nong-nghiep.classification.update";
    public const string ClassificationDelete = "nong-nghiep.classification.delete";
}
