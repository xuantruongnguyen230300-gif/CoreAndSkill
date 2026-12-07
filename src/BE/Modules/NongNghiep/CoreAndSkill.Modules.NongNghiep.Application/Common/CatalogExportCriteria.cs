namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Dựng CatalogSearchCriteria từ lệnh xuất và các cặp (khoá, giá trị) của dòng nhật ký xuất. Page/PageSize không đọc ở đường xuất (xuất là xuất cả tập) nên
// đặt 1/1 — truy vấn đếm và đọc theo luồng bỏ qua chúng. Chỉ ghi thứ ĐÃ CHỌN — không dữ liệu của bản ghi bị xuất (luật S13).
public static class CatalogExportCriteria
{
    public static CatalogSearchCriteria From(ICatalogExportQuery command)
        => new(
            Page: 1,
            PageSize: 1,
            command.SortBy ?? CatalogRules.DefaultSortBy,
            command.SortDescending,
            command.SearchText,
            command.Source,
            command.IsActive);

    public static KeyValuePair<string, object?>[] AuditFilter(CatalogSearchCriteria criteria, params KeyValuePair<string, object?>[] extra)
        =>
        [
            new("sortBy", criteria.SortBy),
            new("sortDescending", criteria.SortDescending),
            new("searchText", criteria.SearchText),
            new("source", criteria.Source),
            new("isActive", criteria.IsActive),
            .. extra,
        ];
}
