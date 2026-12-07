using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Catalog lỗi mà chính CatalogEntity trả ra — cùng project với code trả nó (docs/quy-uoc/be-entity-domain.md §3.3). Dùng chung mọi danh mục:
// Mã và Tên là hai ô bắt buộc duy nhất của form danh mục khi menu không nêu thêm (CH-BR-05, CH-BR-06).
public static class CatalogDomainErrors
{
    // Loại BusinessRule, KHÔNG Validation — cùng lý do StudentDomainErrors.FullNameRequired của trung-tam: Domain không biết lỗi nhập liệu.
    // Lỗi nhập liệu người dùng thấy do validator của lệnh bắt trước.
    public static readonly Error CodeRequired = new(
        "NONGNGHIEP.CATALOG.CODE_REQUIRED", "Mã bắt buộc.", ErrorType.BusinessRule);

    public static readonly Error NameRequired = new(
        "NONGNGHIEP.CATALOG.NAME_REQUIRED", "Tên bắt buộc.", ErrorType.BusinessRule);

    public static readonly Error LibraryKeyRequired = new(
        "NONGNGHIEP.CATALOG.LIBRARY_KEY_REQUIRED", "Khoá bản mẫu bắt buộc.", ErrorType.BusinessRule);

    // Bất biến của các ô chọn giá trị cố định và ô bản cha — entity tự giữ để lối gọi bỏ qua validator không ghi được dữ liệu sai.
    public static readonly Error FieldInvalid = new(
        "NONGNGHIEP.CATALOG.FIELD_INVALID", "Lĩnh vực không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error UnitInvalid = new(
        "NONGNGHIEP.CATALOG.UNIT_INVALID", "Đơn vị không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error ParentRequired = new(
        "NONGNGHIEP.CATALOG.PARENT_REQUIRED", "Bản ghi cha bắt buộc.", ErrorType.BusinessRule);

    public static readonly Error DaysInvalid = new(
        "NONGNGHIEP.CATALOG.DAYS_INVALID", "Số ngày phải là số nguyên không âm.", ErrorType.BusinessRule);

    public static readonly Error StageNameRequired = new(
        "NONGNGHIEP.CATALOG.STAGE_NAME_REQUIRED", "Tên giai đoạn bắt buộc.", ErrorType.BusinessRule);

    // Nhóm Danh mục vật tư — bất biến của các ô chọn cố định và của dòng con (entity tự giữ, như UnitInvalid).
    public static readonly Error MaterialGroupInvalid = new(
        "NONGNGHIEP.CATALOG.MATERIAL_GROUP_INVALID", "Nhóm vật tư không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error MaterialClassInvalid = new(
        "NONGNGHIEP.CATALOG.MATERIAL_CLASS_INVALID", "Phân loại vật tư không hợp lệ hay không thuộc nhóm vật tư đã chọn.", ErrorType.BusinessRule);

    public static readonly Error ControlStatusInvalid = new(
        "NONGNGHIEP.CATALOG.CONTROL_STATUS_INVALID", "Tình trạng kiểm soát không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error ClassInvalid = new(
        "NONGNGHIEP.CATALOG.CLASS_INVALID", "Phân loại không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error PackageFormInvalid = new(
        "NONGNGHIEP.CATALOG.PACKAGE_FORM_INVALID", "Dạng đóng gói không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error DistributionFormInvalid = new(
        "NONGNGHIEP.CATALOG.DISTRIBUTION_FORM_INVALID", "Hình thức lưu hành không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error OriginRequired = new(
        "NONGNGHIEP.CATALOG.ORIGIN_REQUIRED", "Xuất xứ bắt buộc.", ErrorType.BusinessRule);

    public static readonly Error PhoneInvalid = new(
        "NONGNGHIEP.CATALOG.PHONE_INVALID", "Điện thoại chỉ gồm chữ số, dấu + và khoảng trắng.", ErrorType.BusinessRule);

    public static readonly Error IngredientInvalid = new(
        "NONGNGHIEP.CATALOG.INGREDIENT_INVALID", "Dòng hoạt chất / thành phần thiếu hoạt chất / thành phần hay đơn vị, hoặc đơn vị quá dài.", ErrorType.BusinessRule);

    public static readonly Error IngredientRepeated = new(
        "NONGNGHIEP.CATALOG.INGREDIENT_REPEATED", "Một hoạt chất / thành phần không được lặp hai dòng.", ErrorType.BusinessRule);

    public static readonly Error ContentInvalid = new(
        "NONGNGHIEP.CATALOG.CONTENT_INVALID", "Hàm lượng phải là số không âm.", ErrorType.BusinessRule);

    public static readonly Error TargetDiseaseRequired = new(
        "NONGNGHIEP.CATALOG.TARGET_DISEASE_REQUIRED", "Dòng đối tượng phòng trừ thiếu dịch bệnh, dịch hại.", ErrorType.BusinessRule);

    // Nhóm Danh mục dịch bệnh, dịch hại và Ngân hàng giá — bất biến của các ô chọn cố định và của dòng con (entity tự giữ).
    public static readonly Error PathogenGroupInvalid = new(
        "NONGNGHIEP.CATALOG.PATHOGEN_GROUP_INVALID", "Nhóm tác nhân gây bệnh không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error LegalCategoryInvalid = new(
        "NONGNGHIEP.CATALOG.LEGAL_CATEGORY_INVALID", "Danh mục pháp lý không hợp lệ.", ErrorType.BusinessRule);

    public static readonly Error SpeciesInvalid = new(
        "NONGNGHIEP.CATALOG.SPECIES_INVALID", "Danh sách loài mắc bệnh có dòng rỗng hay quá số dòng cho phép.", ErrorType.BusinessRule);

    public static readonly Error SpeciesRepeated = new(
        "NONGNGHIEP.CATALOG.SPECIES_REPEATED", "Một loài không được lặp hai dòng.", ErrorType.BusinessRule);

    public static readonly Error UnitPriceInvalid = new(
        "NONGNGHIEP.CATALOG.UNIT_PRICE_INVALID", "Đơn giá phải là số nguyên đồng, không âm.", ErrorType.BusinessRule);
}
