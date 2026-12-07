using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Application.Attachments;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Application.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Application.Diseases;
using CoreAndSkill.Modules.NongNghiep.Application.Equipment;
using CoreAndSkill.Modules.NongNghiep.Application.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Application.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Application.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Application.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Application.Seasons;
using CoreAndSkill.Modules.NongNghiep.Application.Stock;
using CoreAndSkill.Modules.NongNghiep.Application.Tasks;
using CoreAndSkill.Modules.NongNghiep.Application.YieldForecasts;
using CoreAndSkill.Modules.NongNghiep.Application.ManagementBoards;
using CoreAndSkill.Modules.NongNghiep.Application.Plots;
using CoreAndSkill.Modules.NongNghiep.Application.Procurement;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Attachments;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Diseases;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Equipment;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Households;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.ReferenceData;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Seasons;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Stock;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Tasks;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.YieldForecasts;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Species;
using Microsoft.Extensions.DependencyInjection;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.DependencyInjection;

// Đăng ký hiện thực repository và dịch vụ truy vấn của module — kiểu hiện thực giữ internal nên chỉ đăng ký được ở trong project này.
// AddNongNghiepModule() (Endpoints) gọi đúng một dòng này. Mỗi lượt tài nguyên thêm repository, dịch vụ truy vấn và ILibraryResource của nó ở đây.
public static class NongNghiepInfrastructureServiceCollectionExtensions
{
    public static IServiceCollection AddNongNghiepInfrastructure(this IServiceCollection services)
    {
        ArgumentNullException.ThrowIfNull(services);

        // Dữ liệu tham chiếu nhúng — nạp một lần, chỉ đọc, dùng chung mọi đơn vị (ADR-0178): SINGLETON.
        services.AddSingleton<IAdministrativeUnitCatalog, AdministrativeUnitCatalog>();
        services.AddSingleton<ISampleLibrary, SampleLibrary>();

        // Thư viện danh mục mẫu: một điểm lưu cho cả lượt sao chép. ILibraryResource của từng tài nguyên: AddScoped<ILibraryResource, XLibraryResource>() ở lượt của nó.
        services.AddScoped<ILibraryStoreSession, EfLibraryStoreSession>();

        // Danh mục nuôi trồng (nhóm → loài → sản phẩm, giống): repository, dịch vụ truy vấn, định nghĩa nhập (loài, sản phẩm, giống — nhóm KHÔNG có nhập tệp) và
        // ILibraryResource của từng tài nguyên có nút *Thêm từ hệ thống*.
        services.AddScoped<ICropGroupRepository, EfCropGroupRepository>();
        services.AddScoped<ICropGroupQueryService, EfCropGroupQueryService>();
        services.AddScoped<ILibraryResource, CropGroupLibraryResource>();

        services.AddScoped<ICropSpeciesRepository, EfCropSpeciesRepository>();
        services.AddScoped<ICropSpeciesLookup, EfCropSpeciesLookup>();
        services.AddScoped<ICropSpeciesQueryService, EfCropSpeciesQueryService>();
        services.AddScoped<IImportDefinition, CropSpeciesImportDefinition>();
        services.AddScoped<ILibraryResource, CropSpeciesLibraryResource>();

        services.AddScoped<IAgriProductRepository, EfAgriProductRepository>();
        services.AddScoped<IAgriProductQueryService, EfAgriProductQueryService>();
        services.AddScoped<IImportDefinition, AgriProductImportDefinition>();
        services.AddScoped<ILibraryResource, AgriProductLibraryResource>();

        services.AddScoped<ICropVarietyRepository, EfCropVarietyRepository>();
        services.AddScoped<ICropVarietyQueryService, EfCropVarietyQueryService>();
        services.AddScoped<IImportDefinition, CropVarietyImportDefinition>();
        services.AddScoped<ILibraryResource, CropVarietyLibraryResource>();

        // Danh mục vật tư (hoạt chất, doanh nghiệp vật tư, thiết bị – dụng cụ, thuốc, phân bón): repository, dịch vụ truy vấn, định nghĩa nhập (doanh nghiệp vật tư KHÔNG có nhập tệp)
        // và ILibraryResource của bốn tài nguyên có nút *Thêm từ hệ thống* (doanh nghiệp vật tư không có thư viện). Hai seam tra cha của thuốc, phân bón: doanh nghiệp và hoạt chất.
        services.AddScoped<IActiveIngredientRepository, EfActiveIngredientRepository>();
        services.AddScoped<IActiveIngredientLookup, EfActiveIngredientLookup>();
        services.AddScoped<IActiveIngredientQueryService, EfActiveIngredientQueryService>();
        services.AddScoped<IImportDefinition, ActiveIngredientImportDefinition>();
        services.AddScoped<ILibraryResource, ActiveIngredientLibraryResource>();

        services.AddScoped<IInputSupplierRepository, EfInputSupplierRepository>();
        services.AddScoped<IInputSupplierLookup, EfInputSupplierLookup>();
        services.AddScoped<IInputSupplierQueryService, EfInputSupplierQueryService>();

        services.AddScoped<IEquipmentRepository, EfEquipmentRepository>();
        services.AddScoped<IEquipmentQueryService, EfEquipmentQueryService>();
        services.AddScoped<IImportDefinition, EquipmentImportDefinition>();
        services.AddScoped<ILibraryResource, EquipmentLibraryResource>();

        services.AddScoped<IPesticideRepository, EfPesticideRepository>();
        services.AddScoped<IPesticideQueryService, EfPesticideQueryService>();
        services.AddScoped<IImportDefinition, PesticideImportDefinition>();
        services.AddScoped<ILibraryResource, PesticideLibraryResource>();

        services.AddScoped<IFertilizerRepository, EfFertilizerRepository>();
        services.AddScoped<IFertilizerQueryService, EfFertilizerQueryService>();
        services.AddScoped<IImportDefinition, FertilizerImportDefinition>();
        services.AddScoped<ILibraryResource, FertilizerLibraryResource>();

        // Danh mục dịch bệnh, dịch hại (vị trí gây bệnh, tác nhân gây hại, dịch bệnh kèm loài mắc bệnh): repository, dịch vụ truy vấn, định nghĩa nhập và ILibraryResource của cả ba. IDiseaseLookup là seam
        // tra dịch bệnh cho dòng đối tượng phòng trừ của thuốc.
        services.AddScoped<IDiseaseLocationRepository, EfDiseaseLocationRepository>();
        services.AddScoped<IDiseaseLocationQueryService, EfDiseaseLocationQueryService>();
        services.AddScoped<IImportDefinition, DiseaseLocationImportDefinition>();
        services.AddScoped<ILibraryResource, DiseaseLocationLibraryResource>();

        services.AddScoped<IPathogenRepository, EfPathogenRepository>();
        services.AddScoped<IPathogenQueryService, EfPathogenQueryService>();
        services.AddScoped<IImportDefinition, PathogenImportDefinition>();
        services.AddScoped<ILibraryResource, PathogenLibraryResource>();

        services.AddScoped<IDiseaseRepository, EfDiseaseRepository>();
        services.AddScoped<IDiseaseLookup, EfDiseaseLookup>();
        services.AddScoped<IDiseaseQueryService, EfDiseaseQueryService>();
        services.AddScoped<IImportDefinition, DiseaseImportDefinition>();
        services.AddScoped<ILibraryResource, DiseaseLibraryResource>();

        // Ngân hàng giá: repository, dịch vụ truy vấn, định nghĩa nhập (KHÔNG có thư viện mẫu). IPriceMaterialReader tra vật tư đa hình; IPriceBankUsage đếm dòng giá của một vật tư cho IN_USE
        // của năm danh mục vật tư.
        services.AddScoped<IPriceBankRepository, EfPriceBankRepository>();
        services.AddScoped<IPriceMaterialReader, EfPriceMaterialReader>();
        services.AddScoped<IPriceBankUsage, EfPriceBankUsage>();
        services.AddScoped<IPriceBankQueryService, EfPriceBankQueryService>();
        services.AddScoped<IImportDefinition, PriceBankImportDefinition>();

        // Tổ chức sản xuất (nhóm sản xuất, ban quản lý, nông hộ, vườn): repository và dịch vụ truy vấn. Không có nhập tệp ở nhóm sản xuất (P1-Q29); xuất tệp chỉ ở nông hộ
        // (ExportExecutor của Core). Vườn chưa có nhập tệp — khoá `plots.import` chưa seed.
        services.AddScoped<IProductionGroupRepository, EfProductionGroupRepository>();
        services.AddScoped<IProductionGroupQueryService, EfProductionGroupQueryService>();

        services.AddScoped<IManagementBoardRepository, EfManagementBoardRepository>();
        services.AddScoped<IManagementBoardQueryService, EfManagementBoardQueryService>();

        services.AddScoped<IHouseholdRepository, EfHouseholdRepository>();
        services.AddScoped<IHouseholdQueryService, EfHouseholdQueryService>();

        services.AddScoped<IPlotRepository, EfPlotRepository>();
        services.AddScoped<IPlotQueryService, EfPlotQueryService>();

        // Pha 2 — Quy trình sản xuất (hàng đang soạn, phiên bản đã xuất bản, cây nút phẳng; KHÔNG nhập/xuất tệp) và Quy định xử lý dịch bệnh (không nhập/xuất, không thư viện). Cả hai là dữ liệu chung
        // của đơn vị. IProcessSampleLibrary là thư viện quy trình mẫu nhúng (SINGLETON, tệp JSON). Hai seam *Usage đếm mùa vụ thật (lượt Mùa vụ).
        services.AddSingleton<IProcessSampleLibrary, ProcessSampleLibrary>();
        services.AddScoped<IProductionProcessRepository, EfProductionProcessRepository>();
        services.AddScoped<IProductionProcessQueryService, EfProductionProcessQueryService>();
        services.AddScoped<IProductionProcessUsage, SeasonProductionProcessUsage>();

        services.AddScoped<IDiseaseRegulationRepository, EfDiseaseRegulationRepository>();
        services.AddScoped<IDiseaseRegulationQueryService, EfDiseaseRegulationQueryService>();
        services.AddScoped<IDiseaseRegulationUsage, SeasonDiseaseRegulationUsage>();

        // Mùa vụ + Kế hoạch sản xuất + Kế hoạch chi phí (lượt Mùa vụ): repository, repository khởi chạy, dịch vụ truy vấn của ba tài nguyên và nguồn đơn giá nhân công (hôm nay rỗng). Hai seam *Usage ở trên đã có hiện thực thật: đếm mùa vụ
        // trỏ tới quy trình, quy định để chặn xoá.
        services.AddScoped<ISeasonRepository, EfSeasonRepository>();
        services.AddScoped<ISeasonLaunchRepository, EfSeasonLaunchRepository>();
        services.AddScoped<ISeasonQueryService, EfSeasonQueryService>();
        services.AddScoped<IProductionPlanQueryService, EfProductionPlanQueryService>();
        services.AddScoped<ICostPlanQueryService, EfCostPlanQueryService>();
        services.AddScoped<ILaborRateSource, NoLaborRateSource>();
        services.AddScoped<IPlotUsage, SeasonPlotUsage>();

        // Công việc + Nhật ký dịch bệnh + Dự báo sản lượng (lượt Công việc): repository và dịch vụ truy vấn của ba tài nguyên. Cả ba là bản ghi có chủ thể nông hộ hay nhóm — bộ lọc HouseholdScope tự áp qua DbContext;
        // tài khoản liên kết còn bị giới hạn thêm ở handler (duyệt, sửa, thêm kỳ, đóng kỳ là việc của người không bị giới hạn).
        services.AddScoped<ITaskRepository, EfTaskRepository>();
        services.AddScoped<ITaskQueryService, EfTaskQueryService>();
        services.AddScoped<IDiseaseDiaryRepository, EfDiseaseDiaryRepository>();
        services.AddScoped<IDiseaseDiaryQueryService, EfDiseaseDiaryQueryService>();
        services.AddScoped<IYieldForecastRepository, EfYieldForecastRepository>();
        services.AddScoped<IYieldForecastQueryService, EfYieldForecastQueryService>();

        // Pha 4 (luồng C) — Kế hoạch thu mua (kèm đợt), Thu hoạch (chỉ xem, tổng hợp), Phiếu thu mua (kèm sản phẩm phụ), Yêu cầu bán hàng: repository và dịch vụ truy vấn; IProcurementLookup là phần đọc nơi khác dùng chung của ba tài nguyên ghi.
        // Phiếu thu mua Hoàn thành CHƯA nối sang kho nông sản (P4-Q09) — nối ở pha 5.
        services.AddScoped<IProcurementLookup, CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement.EfProcurementLookup>();
        services.AddScoped<IProcurementPlanRepository, CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement.EfProcurementPlanRepository>();
        services.AddScoped<IProcurementPlanQueryService, CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement.EfProcurementPlanQueryService>();
        services.AddScoped<IPurchaseOrderRepository, CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement.EfPurchaseOrderRepository>();
        services.AddScoped<IPurchaseOrderQueryService, CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement.EfPurchaseOrderQueryService>();
        services.AddScoped<ISaleRequestRepository, CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement.EfSaleRequestRepository>();
        services.AddScoped<ISaleRequestQueryService, CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement.EfSaleRequestQueryService>();
        services.AddScoped<IHarvestQueryService, CoreAndSkill.Modules.NongNghiep.Infrastructure.Procurement.EfHarvestQueryService>();

        // Pha 6 — Kiểm soát nội bộ và Thông báo (luồng B): một dòng, hiện thực ở tệp riêng.
        services.AddNongNghiepControl();

        // Pha 6 — trang chủ nông nghiệp (hai lời đọc tổng hợp): một dòng, hiện thực ở tệp riêng.
        services.AddNongNghiepHome();

        // Pha 3 — lõi chứng từ kho (ADR-0180): tra cứu, cấu hình, bộ đếm, dịch vụ ghi sổ, repository và dịch vụ truy vấn của kho, chứng từ, tồn đầu kỳ, kiểm kê, yêu cầu cấp phát.
        // StockNumbering đăng ký cả kiểu cụ thể vì dịch vụ ghi sổ dùng hàm nội bộ của nó (cùng một câu cấp số).
        services.AddScoped<IStockLookup, EfStockLookup>();
        services.AddScoped<IWarehouseConfigStore, EfWarehouseConfigStore>();
        services.AddScoped<StockNumbering>();
        services.AddScoped<IStockNumbering>(sp => sp.GetRequiredService<StockNumbering>());
        services.AddScoped<IStockPosting, StockPostingService>();
        services.AddScoped<IWarehouseRepository, EfWarehouseRepository>();
        services.AddScoped<IWarehouseQueryService, EfWarehouseQueryService>();
        services.AddScoped<IStockDocumentRepository, EfStockDocumentRepository>();
        services.AddScoped<IStockDocumentQueryService, EfStockDocumentQueryService>();
        services.AddScoped<IOpeningStockRepository, EfOpeningStockRepository>();
        services.AddScoped<IOpeningStockQueryService, EfOpeningStockQueryService>();
        services.AddScoped<IStocktakeRepository, EfStocktakeRepository>();
        services.AddScoped<IStocktakeQueryService, EfStocktakeQueryService>();
        services.AddScoped<IRequisitionRepository, EfRequisitionRepository>();
        services.AddScoped<IRequisitionQueryService, EfRequisitionQueryService>();

        // Pha 5 — kho nông sản: danh mục Phân loại sản phẩm hai cấp, nguồn phiếu thu mua của phiếu nhập thu mua.
        services.AddScoped<IProductClassificationRepository, EfProductClassificationRepository>();
        services.AddScoped<IProductClassificationQueryService, EfProductClassificationQueryService>();
        services.AddScoped<IPurchaseSourceQueryService, EfPurchaseSourceQueryService>();

        // Tệp đính kèm của chứng từ kho và phiếu thu mua (ADR-0183, ADR-0184): mười một purpose, bốn checker cho bốn bảng chủ, cửa gắn và mô tả tệp qua cơ chế tệp của Core. Nguồn purpose là SINGLETON (FilePurposeCatalog dựng lúc khởi động); checker Scoped như
        // checker của Core vì cần DbContext và phạm vi nông hộ của request.
        services.AddSingleton<IFilePurposeSource, NongNghiepFilePurposeSource>();
        services.AddScoped<IDocumentAttachments, DocumentAttachments>();
        services.AddScoped<IFileOwnerAccessChecker, StockDocumentFileOwnerAccessChecker>();
        services.AddScoped<IFileOwnerAccessChecker, StocktakeFileOwnerAccessChecker>();
        services.AddScoped<IFileOwnerAccessChecker, OpeningBalanceFileOwnerAccessChecker>();
        services.AddScoped<IFileOwnerAccessChecker, PurchaseOrderFileOwnerAccessChecker>();

        // Phạm vi nông hộ (ADR-0179): IHouseholdScope là scoped, MỘT trạng thái mỗi request. Nguồn thật tra nông hộ theo `user_id` (lấy DbContext lười qua IServiceProvider);
        // IMyHouseholdReader đọc hồ sơ tóm tắt cho `me/household`.
        services.AddScoped<IHouseholdScopeSource, HouseholdScopeSource>();
        services.AddScoped<IMyHouseholdReader, EfMyHouseholdReader>();
        services.AddScoped<IHouseholdScope, HouseholdScope>();

        return services;
    }
}
