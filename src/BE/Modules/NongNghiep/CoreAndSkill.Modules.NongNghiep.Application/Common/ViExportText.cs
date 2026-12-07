using System.Globalization;
using CoreAndSkill.Modules.NongNghiep.Application.AdministrativeUnits;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Chữ trong TỆP XUẤT của module Nông nghiệp — tiếng Việt cả tiêu đề lẫn giá trị (ngoại lệ đã chốt cho module dự án, docs/contracts/du-an/catalog.md §6; khuôn
// ViExportText của module trung-tam). Chỉ module này: tệp xuất của Core giữ khoá kỹ thuật (docs/wiki-core/be/16-i18n-va-ma-loi.md). Nhãn lấy đúng câu chữ của
// spec màn 44–45 (docs/Design/Screens/). Mã trên dây là ASCII; nhãn tiếng Việt chỉ sinh ra ở đây.
internal static class ViExportText
{
    public static string Source(string code) => code switch
    {
        CatalogSources.Enterprise => "Doanh nghiệp",
        CatalogSources.Inherited => "DN kế thừa",
        _ => code,
    };

    public static string Status(bool isActive) => isActive switch
    {
        true => "Hoạt động",
        false => "Ngừng hoạt động",
    };

    public static string Field(string code) => code switch
    {
        CatalogUnits.FieldCrop => "Trồng trọt",
        _ => code,
    };

    // Đơn vị sản lượng, đơn vị tính, đơn vị cơ sở, đơn vị tính của vật tư — các miền không mâu thuẫn nhau (cùng mã cùng nhãn) nên một hàm.
    public static string Unit(string code) => code switch
    {
        "kg" => "kg",
        "ta" => "tạ",
        "tan" => "tấn",
        "yen" => "yến",
        "cay" => "cây",
        "cong" => "công",
        "goc" => "gốc",
        "ha" => "ha",
        "m2" => "m²",
        "ml" => "ml",
        "lit" => "lít",
        "m3" => "m³",
        "bao" => "bao",
        "thung" => "thùng",
        "chai" => "chai",
        "lo" => "lọ",
        "ong" => "ống",
        _ => code,
    };

    // Nhãn của các ô chọn cố định thuộc nhóm Danh mục vật tư (MaterialChoices): mã null hay lạ thì trả chuỗi rỗng / chính mã.
    public static string MaterialGroup(string? code) => code switch
    {
        null => string.Empty,
        "PESTICIDE" => "Thuốc bảo vệ thực vật",
        "FERTILIZER" => "Phân bón",
        _ => code,
    };

    // Phân loại thuốc (13), phân loại phân bón (5) — cột Phân loại của thuốc, phân bón, hoạt chất.
    public static string MaterialClass(string? code) => code switch
    {
        null => string.Empty,
        "INSECTICIDE" => "Thuốc trừ sâu",
        "FUNGICIDE" => "Thuốc trừ bệnh",
        "HERBICIDE" => "Thuốc trừ cỏ",
        "RODENTICIDE" => "Thuốc trừ chuột",
        "GROWTH_REGULATOR" => "Thuốc điều hoà sinh trưởng",
        "INSECT_ATTRACTANT" => "Chất dẫn dụ côn trùng",
        "MOLLUSCICIDE" => "Thuốc trừ ốc",
        "ADJUVANT" => "Chất hỗ trợ (chất trải)",
        "TERMITICIDE" => "Thuốc trừ mối",
        "FOREST_PRODUCT_PRESERVATIVE" => "Thuốc bảo quản lâm sản",
        "WAREHOUSE_FUMIGANT" => "Thuốc khử trùng kho",
        "POST_HARVEST_PRESERVATIVE" => "Thuốc bảo quản nông sản sau thu hoạch",
        "SEED_TREATMENT" => "Thuốc xử lý hạt giống",
        "INORGANIC" => "Phân bón vô cơ",
        "ORGANIC" => "Phân bón hữu cơ",
        "BIOLOGICAL" => "Phân bón sinh học",
        "MICROBIAL" => "Phân bón vi sinh",
        "FOLIAR" => "Phân bón lá",
        _ => code,
    };

    public static string ControlStatus(string? code) => code switch
    {
        null => string.Empty,
        "BANNED" => "Cấm",
        "RESTRICTED" => "Hạn chế",
        _ => code,
    };

    public static string DistributionForm(string? code) => code switch
    {
        null => string.Empty,
        "PUBLISHED" => "Công bố lưu hành",
        "INTERNAL" => "Tự sản xuất dùng nội bộ",
        _ => code,
    };

    // Tám nhóm tác nhân gây bệnh (TNH-BR-01).
    public static string PathogenGroup(string? code) => code switch
    {
        null => string.Empty,
        "WEED" => "Cỏ dại",
        "INSECT" => "Côn trùng",
        "RODENT_SNAIL" => "Động vật gặm nhấm/ốc sên",
        "PARASITE" => "Ký sinh trùng",
        "FUNGUS" => "Nấm",
        "MITE" => "Nhện",
        "BACTERIA" => "Vi khuẩn",
        "VIRUS_VIROID" => "Virus và viroid",
        _ => code,
    };

    // Năm nhóm vật tư của Ngân hàng giá (NHG-BR-01).
    public static string PriceGroup(string? code) => code switch
    {
        null => string.Empty,
        "CROP_VARIETY" => "Giống cây trồng",
        "PESTICIDE" => "Thuốc bảo vệ thực vật",
        "FERTILIZER" => "Phân bón",
        "ACTIVE_INGREDIENT" => "Hoạt chất / thành phần",
        "EQUIPMENT" => "Thiết bị – dụng cụ",
        _ => code,
    };

    // Phân loại ở Ngân hàng giá: phân loại thuốc, phân bón (MaterialClass) hay thiết bị.
    public static string PriceClass(string? code) => code switch
    {
        "EQUIPMENT_TOOL" => "Thiết bị, công cụ",
        _ => MaterialClass(code),
    };


    // Địa chỉ một chuỗi `<chi tiết>, <xã>, <tỉnh>` (DCH-AC-01.6) — bỏ phần chi tiết khi trống.
    public static string Address(AddressDto address)
        => string.Join(", ", new[] { address.Detail, address.WardName, address.ProvinceName }.Where(part => !string.IsNullOrWhiteSpace(part)));

    // Số trong tệp xuất: dấu phẩy thập phân kiểu Việt Nam, không dấu ngăn nghìn.
    public static string Number(decimal value) => value.ToString("0.####", CultureInfo.InvariantCulture).Replace('.', ',');

    public static string Number(int value) => value.ToString(CultureInfo.InvariantCulture);

    // Năng lực sản xuất (tấn/ha): chưa có thì chữ `Đang cập nhật` (NSX-BR-06).
    public static string Capacity(decimal? value) => value switch
    {
        { } capacity => Number(capacity),
        null => "Đang cập nhật",
    };
}
