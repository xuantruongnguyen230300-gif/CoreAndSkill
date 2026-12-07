using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Độ dài, miền giá trị DÙNG CHUNG của mọi danh mục — khớp CH-BR-05, CH-BR-06, CH-BR-09 và cấu hình EF ở CatalogEntityConfiguration.
// Độ dài của cột riêng từng danh mục do lượt tài nguyên đó khai ở `<Tài nguyên>Rules`.
public static class CatalogRules
{
    public const int CodeMaxLength = 50;
    public const int NameMaxLength = 200;
    public const int SearchTextMaxLength = 100;
    public const int PageSizeMax = 200;

    // Cột sắp xếp chung của mọi danh sách danh mục — tên FIELD của DTO (docs/contracts/README.md §8). Danh mục có cột riêng
    // nối thêm bằng tham số `extraSortBy` của CatalogListQueryValidator.
    public static readonly IReadOnlyList<string> SortByAllowlist = ["code", "name", "source", "isActive"];

    public const string DefaultSortBy = "code";

    // `source` lọc theo hai giá trị của CatalogSources.
    public static readonly IReadOnlyList<string> SourceAllowlist = [CatalogSources.Enterprise, CatalogSources.Inherited];
}
