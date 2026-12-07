using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Fertilizers;

// Phân bón — bảng nong_nghiep.fertilizer kèm fertilizer_ingredient (thành phần) — spec/nong-nghiep/phan-bon/business-rules.md §5. Thuộc một doanh nghiệp vật tư đầu vào
// (SupplierId cho phép null ở domain vì lý do như Pesticide — bản kế thừa từ thư viện). Bảng thành phần là con của aggregate. Hình ảnh chưa có ở lượt này.
public sealed class Fertilizer : CatalogEntity
{
    public const int DosageFormMaxLength = 100;
    public const int ColorMaxLength = 50;
    public const int CitationMaxLength = 500;
    public const int DescriptionMaxLength = 1000;
    public const int MaxRows = MaterialIngredients.MaxRows;

    private readonly List<FertilizerIngredient> _ingredients = [];

    public string Class { get; private set; } = string.Empty;

    public string Unit { get; private set; } = string.Empty;

    public string? DosageForm { get; private set; }

    public string? Color { get; private set; }

    public string DistributionForm { get; private set; } = string.Empty;

    public string OriginCountry { get; private set; } = string.Empty;

    public Guid? SupplierId { get; private set; }

    public string? Citation { get; private set; }

    public string? Description { get; private set; }

    // Chỉ các dòng CHƯA xoá có nghĩa; thứ tự bằng SortOrder.
    public IReadOnlyCollection<FertilizerIngredient> Ingredients => _ingredients;

    private Fertilizer()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Fertilizer> Create(
        string? code,
        string? name,
        string? @class,
        string? unit,
        string? dosageForm,
        string? color,
        string? distributionForm,
        string? originCountry,
        Guid? supplierId,
        string? citation,
        string? description,
        bool isActive,
        IReadOnlyList<IngredientInput> ingredients)
    {
        var entity = new Fertilizer();
        var applied = entity.Apply(
            code, name, @class, unit, dosageForm, color, distributionForm, originCountry, supplierId, citation, description, ingredients);
        if (applied.IsFailure)
            return Result.Failure<Fertilizer>(applied.Error!);

        entity.SetActive(isActive);
        entity.ReplaceRows(ingredients);
        return Result.Success(entity);
    }

    // Sửa mọi ô và THAY danh sách thành phần. Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey.
    public Result Update(
        string? code,
        string? name,
        string? @class,
        string? unit,
        string? dosageForm,
        string? color,
        string? distributionForm,
        string? originCountry,
        Guid? supplierId,
        string? citation,
        string? description,
        bool isActive,
        IReadOnlyList<IngredientInput> ingredients)
    {
        var applied = Apply(
            code, name, @class, unit, dosageForm, color, distributionForm, originCountry, supplierId, citation, description, ingredients);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        ReplaceRows(ingredients);
        return Result.Success();
    }

    // Xoá mềm phân bón kéo theo thành phần của nó. Việc chặn "đang được dùng" là của handler.
    public override void Remove()
    {
        base.Remove();
        foreach (var row in _ingredients)
            row.IsDeleted = true;
    }

    private Result Apply(
        string? code,
        string? name,
        string? @class,
        string? unit,
        string? dosageForm,
        string? color,
        string? distributionForm,
        string? originCountry,
        Guid? supplierId,
        string? citation,
        string? description,
        IReadOnlyList<IngredientInput> ingredients)
    {
        if (!MaterialChoices.FertilizerClasses.TryNormalize(@class, out var classCode))
            return Result.Failure(CatalogDomainErrors.ClassInvalid);

        if (!MaterialChoices.MaterialUnits.TryNormalize(unit, out var unitCode))
            return Result.Failure(CatalogDomainErrors.UnitInvalid);

        if (!MaterialChoices.DistributionForms.TryNormalize(distributionForm, out var distributionCode))
            return Result.Failure(CatalogDomainErrors.DistributionFormInvalid);

        var origin = TextNormalizer.NormalizeOptional(originCountry);
        if (origin is null)
            return Result.Failure(CatalogDomainErrors.OriginRequired);

        if (supplierId == Guid.Empty)
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        var checkedIngredients = MaterialIngredients.Check(ingredients);
        if (checkedIngredients.IsFailure)
            return checkedIngredients;

        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        Class = classCode;
        Unit = unitCode;
        DosageForm = TextNormalizer.NormalizeOptional(dosageForm);
        Color = TextNormalizer.NormalizeOptional(color);
        DistributionForm = distributionCode;
        OriginCountry = origin;
        SupplierId = supplierId;
        Citation = TextNormalizer.NormalizeOptional(citation);
        Description = TextNormalizer.NormalizeOptional(description);
        return Result.Success();
    }

    private void ReplaceRows(IReadOnlyList<IngredientInput> ingredients)
        => ChildRows.Replace(_ingredients, ingredients, (order, input) => FertilizerIngredient.Create(Id, order, input), (row, order, input) => row.Set(order, input));
}

// Một dòng thành phần của phân bón — bảng nong_nghiep.fertilizer_ingredient (PB-BR-03). Thuộc aggregate Fertilizer. Gỡ là xoá mềm.
public sealed class FertilizerIngredient : BaseEntity, ITenantScoped, ISortedRow
{
    public Guid TenantId { get; init; }

    public Guid FertilizerId { get; private set; }

    public int SortOrder { get; private set; }

    public Guid ActiveIngredientId { get; private set; }

    public decimal? Content { get; private set; }

    public string Unit { get; private set; } = string.Empty;

    public bool IsMain { get; private set; }

    private FertilizerIngredient()
    {
        // EF Core cần ctor không tham số.
    }

    internal static FertilizerIngredient Create(Guid fertilizerId, int sortOrder, IngredientInput input)
    {
        var row = new FertilizerIngredient { FertilizerId = fertilizerId };
        row.Set(sortOrder, input);
        return row;
    }

    internal void Set(int sortOrder, IngredientInput input)
    {
        SortOrder = sortOrder;
        ActiveIngredientId = input.ActiveIngredientId;
        Content = input.Content;
        Unit = TextNormalizer.NormalizeOptional(input.Unit) ?? string.Empty;
        IsMain = input.IsMain;
        IsDeleted = false;
    }
}
