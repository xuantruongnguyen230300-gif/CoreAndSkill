namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Miền giá trị cố định của nhóm Danh mục vật tư (spec/nong-nghiep/{hoat-chat,thuoc-bvtv,phan-bon,thiet-bi-dung-cu}/business-rules.md). Mã là ASCII in hoa (khuôn của `source`,
// `CROP`), riêng đơn vị là chữ thường không dấu (khuôn CatalogUnits). Mỗi giá trị kèm bí danh = nhãn tiếng Việt đã gập (FixedChoices); nhãn có dấu để ghi tệp xuất ở ViExportText.
public static class MaterialChoices
{
    public const string GroupPesticide = "PESTICIDE";
    public const string GroupFertilizer = "FERTILIZER";

    // Độ dài cột — khớp cấu hình EF và spec §5.
    public const int GroupMaxLength = 30;
    public const int ClassMaxLength = 60;
    public const int ControlStatusMaxLength = 10;
    public const int UnitMaxLength = 20;
    public const int PackageFormMaxLength = 20;
    public const int DistributionFormMaxLength = 30;
    public const int EquipmentClassMaxLength = 40;
    public const int OriginMaxLength = 100;
    public const int ContentUnitMaxLength = 20;

    // Nhóm vật tư (HC-BR-01).
    public static readonly FixedChoices MaterialGroups = new(
        (GroupPesticide, "thuoc bao ve thuc vat"),
        (GroupFertilizer, "phan bon"));

    // 13 phân loại thuốc (TBV-BR-01).
    public static readonly FixedChoices PesticideClasses = new(
        ("INSECTICIDE", "thuoc tru sau"),
        ("FUNGICIDE", "thuoc tru benh"),
        ("HERBICIDE", "thuoc tru co"),
        ("RODENTICIDE", "thuoc tru chuot"),
        ("GROWTH_REGULATOR", "thuoc dieu hoa sinh truong"),
        ("INSECT_ATTRACTANT", "chat dan du con trung"),
        ("MOLLUSCICIDE", "thuoc tru oc"),
        ("ADJUVANT", "chat ho tro (chat trai)"),
        ("TERMITICIDE", "thuoc tru moi"),
        ("FOREST_PRODUCT_PRESERVATIVE", "thuoc bao quan lam san"),
        ("WAREHOUSE_FUMIGANT", "thuoc khu trung kho"),
        ("POST_HARVEST_PRESERVATIVE", "thuoc bao quan nong san sau thu hoach"),
        ("SEED_TREATMENT", "thuoc xu ly hat giong"));

    // 5 phân loại phân bón (PB-BR-01).
    public static readonly FixedChoices FertilizerClasses = new(
        ("INORGANIC", "phan bon vo co"),
        ("ORGANIC", "phan bon huu co"),
        ("BIOLOGICAL", "phan bon sinh hoc"),
        ("MICROBIAL", "phan bon vi sinh"),
        ("FOLIAR", "phan bon la"));

    // Phân loại vật tư của hoạt chất = hợp của hai danh sách trên (HC-BR-02); hai danh sách không có mã chung nên cột chỉ cần một CHECK.
    public static readonly FixedChoices AllMaterialClasses = FixedChoices.Union(PesticideClasses, FertilizerClasses);

    // Phân loại hợp lệ của một NHÓM; nhóm chưa biết thì không có phân loại nào hợp lệ.
    public static FixedChoices? ClassesOf(string? groupCode) => groupCode switch
    {
        GroupPesticide => PesticideClasses,
        GroupFertilizer => FertilizerClasses,
        _ => null,
    };

    // Tình trạng kiểm soát (HC-BR-03).
    public static readonly FixedChoices ControlStatuses = new(
        ("BANNED", "cam"),
        ("RESTRICTED", "han che"));

    // Phân loại thiết bị – dụng cụ (TDC-BR-01): hiện chỉ một giá trị.
    public static readonly FixedChoices EquipmentClasses = new(("EQUIPMENT_TOOL", "thiet bi, cong cu"));

    // Đơn vị tính của thuốc, phân bón (TBV-BR-02) — 7 giá trị (yến, tạ, ml, lít, m³, kg, tấn); nhãn gập trùng mã nên không bí danh.
    public static readonly FixedChoices MaterialUnits = new(
        ("yen", null), ("ta", null), ("ml", null), ("lit", null), ("m3", null), ("kg", null), ("tan", null));

    // Đơn vị tính của thiết bị – dụng cụ (TDC-BR-02) — 12 giá trị.
    public static readonly FixedChoices EquipmentUnits = new(
        ("yen", null), ("ta", null), ("kg", null), ("tan", null), ("ml", null), ("lit", null), ("m3", null),
        ("bao", null), ("thung", null), ("chai", null), ("lo", null), ("ong", null));

    // Dạng đóng gói của thuốc (TBV-AC-02.13): bao, thùng, chai, lọ, ống.
    public static readonly FixedChoices PackageForms = new(
        ("bao", null), ("thung", null), ("chai", null), ("lo", null), ("ong", null));

    // Hình thức lưu hành (TBV-BR-02).
    public static readonly FixedChoices DistributionForms = new(
        ("PUBLISHED", "cong bo luu hanh"),
        ("INTERNAL", "tu san xuat dung noi bo"));
}
