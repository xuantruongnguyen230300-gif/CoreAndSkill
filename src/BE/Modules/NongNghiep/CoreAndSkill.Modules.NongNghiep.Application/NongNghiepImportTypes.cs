namespace CoreAndSkill.Modules.NongNghiep.Application;

// Loại việc nhập tệp của các danh mục (ADR-0158 quyết định 1): cũng là mã hành động của dòng nhật ký khởi tạo, cùng khuôn `nong-nghiep.<tài nguyên số ít>.import`
// với dòng nhật ký xuất. Controller của Endpoints và định nghĩa nhập của Infrastructure dùng chung hằng số này — hai project không tham chiếu nhau. Nhóm nuôi
// trồng KHÔNG có nhập tệp (docs/contracts/du-an/crop-groups.md). Tài nguyên mới có nút Nhập thêm một hằng số.
public static class NongNghiepImportTypes
{
    public const string CropSpecies = "nong-nghiep.crop-species.import";
    public const string AgriProduct = "nong-nghiep.agri-product.import";
    public const string CropVariety = "nong-nghiep.crop-variety.import";
    public const string ActiveIngredient = "nong-nghiep.active-ingredient.import";
    public const string Pesticide = "nong-nghiep.pesticide.import";
    public const string Fertilizer = "nong-nghiep.fertilizer.import";
    public const string Equipment = "nong-nghiep.equipment.import";
    public const string Disease = "nong-nghiep.disease.import";
    public const string Pathogen = "nong-nghiep.pathogen.import";
    public const string DiseaseLocation = "nong-nghiep.disease-location.import";
    public const string PriceBank = "nong-nghiep.price-bank.import";
    public const string Question = "nong-nghiep.question.import";
}
