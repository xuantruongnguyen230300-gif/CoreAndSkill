using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Common;

// Một dòng hoạt chất (của thuốc) hay thành phần (của phân bón) do người dùng nhập — đầu vào chung của Pesticide và Fertilizer (TBV-BR-03, PB-BR-03).
public sealed record IngredientInput(Guid ActiveIngredientId, decimal? Content, string? Unit, bool IsMain);

// Luật của bảng dòng hoạt chất / thành phần, viết MỘT lần cho cả hai aggregate: hoạt chất bắt buộc, đơn vị bắt buộc (chữ tự do ≤ 20), hàm lượng không âm và có
// trần, không lặp một hoạt chất hai dòng. Kiểm trọn trước khi đổi gì — entity thất bại thì KHÔNG đổi gì.
public static class MaterialIngredients
{
    public const int MaxRows = 50;

    // Trần của hàm lượng — khớp cột numeric(18,4) với dư địa lớn.
    public const decimal MaxContent = 1_000_000_000m;

    public static Result Check(IReadOnlyList<IngredientInput> rows)
    {
        var seen = new HashSet<Guid>();
        foreach (var row in rows)
        {
            var unit = TextNormalizer.NormalizeOptional(row.Unit);
            if (row.ActiveIngredientId == Guid.Empty || unit is null || unit.Length > MaterialChoices.ContentUnitMaxLength)
                return Result.Failure(CatalogDomainErrors.IngredientInvalid);

            if (row.Content is { } content && (content < 0 || content > MaxContent))
                return Result.Failure(CatalogDomainErrors.ContentInvalid);

            if (!seen.Add(row.ActiveIngredientId))
                return Result.Failure(CatalogDomainErrors.IngredientRepeated);
        }

        return Result.Success();
    }
}

// Dòng con có thứ tự 1…n — để thay danh sách giữ đúng thứ tự người dùng nhập.
internal interface ISortedRow
{
    int SortOrder { get; }
}

// Thay danh sách dòng con bằng `wanted`, theo VỊ TRÍ: dòng thứ i ghi đè dòng thứ i hiện có (giữ id), dòng thừa của cũ bị xoá mềm, dòng thừa của mới được thêm.
// Cùng khuôn ReplaceStages của CropSpecies; không có chỉ mục duy nhất trên (cha, khoá dòng) vì EF không bảo đảm xoá trước thêm sau trong một lần lưu.
internal static class ChildRows
{
    public static void Replace<TChild, TInput>(
        List<TChild> children, IReadOnlyList<TInput> wanted, Func<int, TInput, TChild> create, Action<TChild, int, TInput> overwrite)
        where TChild : BaseEntity, ISortedRow
    {
        var current = children.Where(child => !child.IsDeleted).OrderBy(child => child.SortOrder).ToList();

        for (var i = 0; i < wanted.Count; i++)
        {
            if (i < current.Count)
                overwrite(current[i], i + 1, wanted[i]);
            else
                children.Add(create(i + 1, wanted[i]));
        }

        for (var i = wanted.Count; i < current.Count; i++)
            current[i].IsDeleted = true;
    }
}
