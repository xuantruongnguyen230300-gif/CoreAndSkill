namespace CoreAndSkill.Modules.NongNghiep.Application.Library;

// Khoá tài nguyên của thư viện mẫu — cũng là tên tệp `ReferenceData/Library/<khoá>.json` (ADR-0178 quyết định 6) và đoạn đường dẫn `<tài-nguyên>` của hai
// endpoint `library`, `library/copy` (docs/contracts/du-an/library.md). Controller (Endpoints) và ILibraryResource (Infrastructure) không tham chiếu nhau nên dùng
// chung hằng số ở đây. Tài nguyên mới có nút *Thêm từ hệ thống* thêm một hằng số.
public static class LibraryResourceKeys
{
    public const string CropGroups = "crop-groups";
    public const string CropSpecies = "crop-species";
    public const string AgriProducts = "agri-products";
    public const string CropVarieties = "crop-varieties";
    public const string ActiveIngredients = "active-ingredients";
    public const string Pesticides = "pesticides";
    public const string Fertilizers = "fertilizers";
    public const string Equipment = "equipment";
    public const string Diseases = "diseases";
    public const string Pathogens = "pathogens";
    public const string DiseaseLocations = "disease-locations";
}
