using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Diseases;

// Dịch bệnh, dịch hại — bảng nong_nghiep.disease kèm disease_species (loài mắc bệnh) — spec/nong-nghiep/dich-benh-dich-hai/business-rules.md §5. Chọn MỘT tác nhân, MỘT vị trí gây bệnh
// (cả hai tuỳ chọn, trỏ bằng id; kiểm "tồn tại, còn Hoạt động" là của handler) và NHIỀU loài mắc bệnh (P1-Q17). Nhóm tác nhân, nhóm nuôi trồng ở form chỉ là bộ lọc ô kế bên, không lưu.
// Bảng loài là CON CỦA AGGREGATE: chỉ Disease tạo, sửa, gỡ nó; xoá mềm dịch bệnh kéo theo nó. Hình ảnh, tài liệu pdf chưa có ở lượt này.
public sealed class Disease : CatalogEntity
{
    public const int ScientificNameMaxLength = 200;
    public const int CitationMaxLength = 500;
    public const int DescriptionMaxLength = 1000;
    public const int MaxSpecies = 100;

    private readonly List<DiseaseSpecies> _species = [];

    public string? ScientificName { get; private set; }

    public string Field { get; private set; } = CatalogUnits.FieldCrop;

    public Guid? PathogenId { get; private set; }

    public Guid? DiseaseLocationId { get; private set; }

    public string? LegalCategory { get; private set; }

    public string? Citation { get; private set; }

    public string? Description { get; private set; }

    // Chỉ các dòng CHƯA xoá có nghĩa; thứ tự bằng SortOrder.
    public IReadOnlyCollection<DiseaseSpecies> Species => _species;

    private Disease()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Disease> Create(
        string? code,
        string? name,
        string? scientificName,
        string? field,
        Guid? pathogenId,
        Guid? diseaseLocationId,
        string? legalCategory,
        string? citation,
        string? description,
        bool isActive,
        IReadOnlyList<Guid> speciesIds)
    {
        var disease = new Disease();
        var applied = disease.Apply(code, name, scientificName, field, pathogenId, diseaseLocationId, legalCategory, citation, description, speciesIds);
        if (applied.IsFailure)
            return Result.Failure<Disease>(applied.Error!);

        disease.SetActive(isActive);
        disease.ReplaceSpecies(speciesIds);
        return Result.Success(disease);
    }

    // Sửa mọi ô và THAY danh sách loài. Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey.
    public Result Update(
        string? code,
        string? name,
        string? scientificName,
        string? field,
        Guid? pathogenId,
        Guid? diseaseLocationId,
        string? legalCategory,
        string? citation,
        string? description,
        bool isActive,
        IReadOnlyList<Guid> speciesIds)
    {
        var applied = Apply(code, name, scientificName, field, pathogenId, diseaseLocationId, legalCategory, citation, description, speciesIds);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        ReplaceSpecies(speciesIds);
        return Result.Success();
    }

    // Xoá mềm dịch bệnh kéo theo dòng loài của nó. Việc chặn "đang được dùng" là của handler.
    public override void Remove()
    {
        base.Remove();
        foreach (var row in _species)
            row.IsDeleted = true;
    }

    private Result Apply(
        string? code,
        string? name,
        string? scientificName,
        string? field,
        Guid? pathogenId,
        Guid? diseaseLocationId,
        string? legalCategory,
        string? citation,
        string? description,
        IReadOnlyList<Guid> speciesIds)
    {
        if (!CatalogUnits.TryNormalizeField(field, out var fieldCode))
            return Result.Failure(CatalogDomainErrors.FieldInvalid);

        string? legalCode = null;
        if (TextNormalizer.NormalizeOptional(legalCategory) is { } legalText)
        {
            if (!DiseaseChoices.LegalCategories.TryNormalize(legalText, out var normalizedLegal))
                return Result.Failure(CatalogDomainErrors.LegalCategoryInvalid);

            legalCode = normalizedLegal;
        }

        if (pathogenId == Guid.Empty || diseaseLocationId == Guid.Empty)
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        if (speciesIds.Count > MaxSpecies || speciesIds.Any(id => id == Guid.Empty))
            return Result.Failure(CatalogDomainErrors.SpeciesInvalid);

        if (speciesIds.Distinct().Count() != speciesIds.Count)
            return Result.Failure(CatalogDomainErrors.SpeciesRepeated);

        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        ScientificName = TextNormalizer.NormalizeOptional(scientificName);
        Field = fieldCode;
        PathogenId = pathogenId;
        DiseaseLocationId = diseaseLocationId;
        LegalCategory = legalCode;
        Citation = TextNormalizer.NormalizeOptional(citation);
        Description = TextNormalizer.NormalizeOptional(description);
        return Result.Success();
    }

    private void ReplaceSpecies(IReadOnlyList<Guid> speciesIds)
        => ChildRows.Replace(_species, speciesIds, (order, id) => DiseaseSpecies.Create(Id, order, id), (row, order, id) => row.Set(order, id));
}

// Một loài cây trồng mắc bệnh — bảng nong_nghiep.disease_species. Thuộc aggregate Disease: chỉ Disease tạo, sửa, gỡ nó. Gỡ là xoá mềm.
public sealed class DiseaseSpecies : BaseEntity, ITenantScoped, ISortedRow
{
    public Guid TenantId { get; init; }

    public Guid DiseaseId { get; private set; }

    // 1…n liên tục theo thứ tự nhập.
    public int SortOrder { get; private set; }

    public Guid CropSpeciesId { get; private set; }

    private DiseaseSpecies()
    {
        // EF Core cần ctor không tham số.
    }

    internal static DiseaseSpecies Create(Guid diseaseId, int sortOrder, Guid cropSpeciesId)
    {
        var row = new DiseaseSpecies { DiseaseId = diseaseId };
        row.Set(sortOrder, cropSpeciesId);
        return row;
    }

    internal void Set(int sortOrder, Guid cropSpeciesId)
    {
        SortOrder = sortOrder;
        CropSpeciesId = cropSpeciesId;
        IsDeleted = false;
    }
}
