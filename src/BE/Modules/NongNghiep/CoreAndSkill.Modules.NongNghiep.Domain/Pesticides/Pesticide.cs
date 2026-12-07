using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;

// Thuốc bảo vệ thực vật — bảng nong_nghiep.pesticide kèm pesticide_ingredient (hoạt chất) và pesticide_target (đối tượng phòng trừ) — spec/nong-nghiep/thuoc-bvtv/business-rules.md §5.
// Thuộc một doanh nghiệp vật tư đầu vào (trỏ bằng id; kiểm "tồn tại, còn Hoạt động" là của handler). Hai bảng con là CON CỦA AGGREGATE: chỉ Pesticide tạo, sửa, gỡ chúng;
// xoá mềm thuốc kéo theo chúng.
//
// SupplierId cho phép null Ở DOMAIN: bản kế thừa từ thư viện mẫu để trống doanh nghiệp (TBV §8, thư viện không có doanh nghiệp) và form Sửa buộc điền — bắt buộc
// do validator của lệnh Thêm / Sửa giữ, không do entity. Hình ảnh (TBV-BR-05) chưa có ở lượt này — cần tài nguyên tệp đính kèm.
public sealed class Pesticide : CatalogEntity
{
    public const int DosageFormMaxLength = 100;
    public const int CitationMaxLength = 500;
    public const int DescriptionMaxLength = 1000;
    public const int MaxRows = MaterialIngredients.MaxRows;
    public const int MaxDays = 100000;

    private readonly List<PesticideIngredient> _ingredients = [];
    private readonly List<PesticideTarget> _targets = [];

    public string Class { get; private set; } = string.Empty;

    public string Unit { get; private set; } = string.Empty;

    public string? DosageForm { get; private set; }

    public string? PackageForm { get; private set; }

    public string DistributionForm { get; private set; } = string.Empty;

    public string OriginCountry { get; private set; } = string.Empty;

    public Guid? SupplierId { get; private set; }

    public string? Citation { get; private set; }

    public string? Description { get; private set; }

    // Chỉ các dòng CHƯA xoá có nghĩa; thứ tự bằng SortOrder.
    public IReadOnlyCollection<PesticideIngredient> Ingredients => _ingredients;

    public IReadOnlyCollection<PesticideTarget> Targets => _targets;

    private Pesticide()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Pesticide> Create(
        string? code,
        string? name,
        string? @class,
        string? unit,
        string? dosageForm,
        string? packageForm,
        string? distributionForm,
        string? originCountry,
        Guid? supplierId,
        string? citation,
        string? description,
        bool isActive,
        IReadOnlyList<IngredientInput> ingredients,
        IReadOnlyList<PesticideTargetInput> targets)
    {
        var entity = new Pesticide();
        var applied = entity.Apply(
            code, name, @class, unit, dosageForm, packageForm, distributionForm, originCountry, supplierId, citation, description, ingredients, targets);
        if (applied.IsFailure)
            return Result.Failure<Pesticide>(applied.Error!);

        entity.SetActive(isActive);
        entity.ReplaceRows(ingredients, targets);
        return Result.Success(entity);
    }

    // Sửa mọi ô và THAY hai danh sách dòng. Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey.
    public Result Update(
        string? code,
        string? name,
        string? @class,
        string? unit,
        string? dosageForm,
        string? packageForm,
        string? distributionForm,
        string? originCountry,
        Guid? supplierId,
        string? citation,
        string? description,
        bool isActive,
        IReadOnlyList<IngredientInput> ingredients,
        IReadOnlyList<PesticideTargetInput> targets)
    {
        var applied = Apply(
            code, name, @class, unit, dosageForm, packageForm, distributionForm, originCountry, supplierId, citation, description, ingredients, targets);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        ReplaceRows(ingredients, targets);
        return Result.Success();
    }

    // Xoá mềm thuốc kéo theo dòng của nó. Việc chặn "đang được dùng" là của handler.
    public override void Remove()
    {
        base.Remove();
        foreach (var row in _ingredients)
            row.IsDeleted = true;

        foreach (var row in _targets)
            row.IsDeleted = true;
    }

    private Result Apply(
        string? code,
        string? name,
        string? @class,
        string? unit,
        string? dosageForm,
        string? packageForm,
        string? distributionForm,
        string? originCountry,
        Guid? supplierId,
        string? citation,
        string? description,
        IReadOnlyList<IngredientInput> ingredients,
        IReadOnlyList<PesticideTargetInput> targets)
    {
        if (!MaterialChoices.PesticideClasses.TryNormalize(@class, out var classCode))
            return Result.Failure(CatalogDomainErrors.ClassInvalid);

        if (!MaterialChoices.MaterialUnits.TryNormalize(unit, out var unitCode))
            return Result.Failure(CatalogDomainErrors.UnitInvalid);

        string? packageCode = null;
        if (TextNormalizer.NormalizeOptional(packageForm) is { } packageText)
        {
            if (!MaterialChoices.PackageForms.TryNormalize(packageText, out var normalizedPackage))
                return Result.Failure(CatalogDomainErrors.PackageFormInvalid);

            packageCode = normalizedPackage;
        }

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

        foreach (var target in targets)
        {
            if (target.DiseaseId == Guid.Empty)
                return Result.Failure(CatalogDomainErrors.TargetDiseaseRequired);

            if (!IsValidDays(target.PreHarvestDays) || !IsValidDays(target.ReentryDays))
                return Result.Failure(CatalogDomainErrors.DaysInvalid);
        }

        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        Class = classCode;
        Unit = unitCode;
        DosageForm = TextNormalizer.NormalizeOptional(dosageForm);
        PackageForm = packageCode;
        DistributionForm = distributionCode;
        OriginCountry = origin;
        SupplierId = supplierId;
        Citation = TextNormalizer.NormalizeOptional(citation);
        Description = TextNormalizer.NormalizeOptional(description);
        return Result.Success();
    }

    private static bool IsValidDays(int? days) => days is null or (>= 0 and <= MaxDays);

    private void ReplaceRows(IReadOnlyList<IngredientInput> ingredients, IReadOnlyList<PesticideTargetInput> targets)
    {
        ChildRows.Replace(_ingredients, ingredients, (order, input) => PesticideIngredient.Create(Id, order, input), (row, order, input) => row.Set(order, input));
        ChildRows.Replace(_targets, targets, (order, input) => PesticideTarget.Create(Id, order, input), (row, order, input) => row.Set(order, input));
    }
}

// Một dòng đối tượng phòng trừ do người dùng nhập — đầu vào của Pesticide.Create / Update.
public sealed record PesticideTargetInput(Guid? CropGroupId, Guid? CropSpeciesId, Guid DiseaseId, int? PreHarvestDays, int? ReentryDays);
