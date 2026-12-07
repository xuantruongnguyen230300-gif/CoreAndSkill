namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Miền giá trị cố định của nhóm Danh mục dịch bệnh, dịch hại và Ngân hàng giá (spec/nong-nghiep/{tac-nhan-gay-hai,dich-benh-dich-hai,ngan-hang-gia}/business-rules.md).
// Cùng khuôn MaterialChoices: mã ASCII in hoa trên dây và trong database, bí danh = nhãn tiếng Việt đã gập (FixedChoices); nhãn có dấu để ghi tệp xuất ở ViExportText.
public static class DiseaseChoices
{
    public const int PathogenGroupMaxLength = 40;
    public const int LegalCategoryMaxLength = 60;
    public const int PriceGroupMaxLength = 30;

    // Tám nhóm tác nhân gây bệnh (TNH-BR-01).
    public static readonly FixedChoices PathogenGroups = new(
        ("WEED", "co dai"),
        ("INSECT", "con trung"),
        ("RODENT_SNAIL", "dong vat gam nham/oc sen"),
        ("PARASITE", "ky sinh trung"),
        ("FUNGUS", "nam"),
        ("MITE", "nhen"),
        ("BACTERIA", "vi khuan"),
        ("VIRUS_VIROID", "virus va viroid"));

    // Mười hai giá trị "Thuộc danh mục pháp lý" (DBH-BR-03).
    public static readonly FixedChoices LegalCategories = new(
        ("BANNED_SLAUGHTER_TREATMENT", "benh cam giet mo, chua benh"),
        ("AQUA_SUPPORTED_DAMAGE", "benh nguy hiem ts duoc ho tro thiet hai"),
        ("MUST_DECLARE_EPIDEMIC", "benh phai cong bo dich"),
        ("PERIODIC_MONITORING", "benh phai giam sat dinh ky"),
        ("MANDATORY_VACCINATION", "benh phai tiem vac-xin bat buoc"),
        ("AQUA_EMERGING_WATCH", "benh thuy san moi noi can theo doi"),
        ("AQUA_MUST_DECLARE_EPIDEMIC", "benh thuy san phai cong bo dich"),
        ("AQUA_ACTIVE_MONITORING", "benh thuy san phai giam sat chu dong"),
        ("ZOONOSIS", "benh zoonosis"),
        ("QUARANTINE_PLANT_GROUP_1", "doi tuong kiem dich tv nhom i"),
        ("QUARANTINE_PLANT_GROUP_2", "doi tuong kiem dich tv nhom ii"),
        ("RISK_ANALYSIS_IMPORT", "vat the phai phan tich nguy co khi nk"));

    // Năm nhóm vật tư có giá ở Ngân hàng giá (NHG-BR-01). Các nhóm vật nuôi, thuỷ sản chưa chọn được (P1-Q05).
    public const string PriceCropVariety = "CROP_VARIETY";
    public const string PricePesticide = "PESTICIDE";
    public const string PriceFertilizer = "FERTILIZER";
    public const string PriceActiveIngredient = "ACTIVE_INGREDIENT";
    public const string PriceEquipment = "EQUIPMENT";

    public static readonly FixedChoices PriceMaterialGroups = new(
        (PriceCropVariety, "giong cay trong"),
        (PricePesticide, "thuoc bao ve thuc vat"),
        (PriceFertilizer, "phan bon"),
        (PriceActiveIngredient, "hoat chat / thanh phan"),
        (PriceEquipment, "thiet bi - dung cu"));

    // Phân loại để LỌC ở Ngân hàng giá: phân loại thuốc + phân bón + thiết bị (giống không có phân loại).
    public static readonly FixedChoices PriceMaterialClasses = FixedChoices.Union(MaterialChoices.AllMaterialClasses, MaterialChoices.EquipmentClasses);

    // Đơn giá: số nguyên đồng ≥ 0, có trần (cột numeric(18,0) còn dư địa lớn) — NHG-BR-03.
    public const decimal MaxUnitPrice = 1_000_000_000_000m;
}
