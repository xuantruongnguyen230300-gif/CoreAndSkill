using CoreAndSkill.Core.Application.Export;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Common;

// Bộ lọc CHUNG của mọi danh sách danh mục (CH-BR-09) và đọc theo lô cho xuất tệp. Mỗi tài nguyên gọi Apply trên bảng của nó RỒI ghép bảng cha, sắp xếp, chiếu
// DTO — MỘT chỗ dựng bộ lọc cho danh sách, đếm và xuất, nên tệp xuất khớp thứ người dùng đang nhìn.
internal static class CatalogQueryFilters
{
    // Ký tự thoát của ILIKE. % và _ là ký tự đại diện nên phải thoát, cùng chính ký tự thoát (thay TRƯỚC).
    internal const string EscapeCharacter = "\\";

    // Tìm một phần trên Mã HOẶC Tên, không phân biệt hoa thường và dấu; lọc Nguồn dữ liệu, Trạng thái.
    public static IQueryable<TEntity> Apply<TEntity>(IQueryable<TEntity> query, CatalogSearchCriteria criteria)
        where TEntity : CatalogEntity
    {
        if (!string.IsNullOrWhiteSpace(criteria.SearchText))
        {
            var pattern = ContainsPattern(criteria.SearchText.Trim());
            query = query.Where(e =>
                EF.Functions.ILike(EF.Functions.Unaccent(e.Code), EF.Functions.Unaccent(pattern), EscapeCharacter)
                || EF.Functions.ILike(EF.Functions.Unaccent(e.Name), EF.Functions.Unaccent(pattern), EscapeCharacter));
        }

        return ApplyFlags(query, criteria);
    }

    // Chỉ hai bộ lọc Nguồn dữ liệu, Trạng thái — cho danh mục tự dựng điều kiện tìm chữ (thuốc bảo vệ thực vật khớp thêm tên hoạt chất, TBV-BR-06).
    public static IQueryable<TEntity> ApplyFlags<TEntity>(IQueryable<TEntity> query, CatalogSearchCriteria criteria)
        where TEntity : CatalogEntity
    {
        if (criteria.Source is { } source)
            query = query.Where(e => e.Source == source);

        if (criteria.IsActive is { } isActive)
            query = query.Where(e => e.IsActive == isActive);

        return query;
    }

    // Khuôn ILIKE `%chữ%` đã thoát ký tự đại diện, dùng với `EF.Functions.ILike(…, EscapeCharacter)`.
    public static string Pattern(string searchText) => ContainsPattern(searchText.Trim());


    // Đọc theo lô cho xuất tệp: `page(skip, take)` trả một lô DTO đã ánh xạ.
    public static IAsyncEnumerable<TDto> Stream<TDto>(int maxRows, Func<int, int, CancellationToken, Task<IReadOnlyList<TDto>>> page, CancellationToken ct)
        => ExportBatches.ReadAsync<TDto>(
            maxRows,
            async (skip, take, token) => ExportBatch.Of(await page(skip, take, token)),
            ct);

    private static string ContainsPattern(string text)
        => "%" + text
            .Replace("\\", "\\\\", StringComparison.Ordinal)
            .Replace("%", "\\%", StringComparison.Ordinal)
            .Replace("_", "\\_", StringComparison.Ordinal) + "%";
}
