using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;

// Hai mươi hai giá trị CỐ ĐỊNH của Tiêu chuẩn nhóm sản xuất, đúng thứ tự thấy ở nguồn (NSX-BR-12) — hằng số của module, mã ASCII trên dây và trong database
// (docs/contracts/du-an/production-groups.md §6). Dùng chung cho quy trình, mùa vụ, quy định dịch bệnh ở Pha 2. Nhãn tiếng Việt/Anh là việc của FE.
public static class ProductionStandards
{
    public const int MaxLength = 60;

    public static readonly FixedChoices Choices = new(
        ("VIETGAP", null),
        ("GLOBALGAP", null),
        ("LOCALGAP", null),
        ("TCVN_11041", null),
        ("ND_109_2018", null),
        ("EU_ORGANIC", null),
        ("USDA_ORGANIC", null),
        ("JAS_ORGANIC", null),
        ("CANADA_ORGANIC_COR", null),
        ("PGS_VIETNAM", null),
        ("HACCP", null),
        ("ISO_22000", null),
        ("FSSC_22000", null),
        ("BRCGS", null),
        ("ASC", null),
        ("MSC", null),
        ("RAINFOREST_ALLIANCE", null),
        ("FAIRTRADE", null),
        ("GRASP", null),
        ("ISO_22005", null),
        ("ISO_14064", null),
        ("HALAL", null));
}
