using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Pathogens;

// Tác nhân gây hại — bảng nong_nghiep.pathogen (spec/nong-nghiep/tac-nhan-gay-hai/business-rules.md §5). Danh mục theo khuôn CatalogEntity; riêng tác nhân: tên khoa học,
// lĩnh vực (bản đầu chỉ Trồng trọt), nhóm tác nhân (8 giá trị cố định, bắt buộc), nguồn trích dẫn, mô tả. Hình ảnh, tài liệu pdf chưa có ở lượt này.
public sealed class Pathogen : CatalogEntity
{
    public const int ScientificNameMaxLength = 200;
    public const int CitationMaxLength = 500;
    public const int DescriptionMaxLength = 1000;

    public string? ScientificName { get; private set; }

    public string Field { get; private set; } = CatalogUnits.FieldCrop;

    public string PathogenGroup { get; private set; } = string.Empty;

    public string? Citation { get; private set; }

    public string? Description { get; private set; }

    private Pathogen()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Pathogen> Create(
        string? code, string? name, string? scientificName, string? field, string? pathogenGroup, string? citation, string? description, bool isActive = true)
    {
        var pathogen = new Pathogen();
        var applied = pathogen.Apply(code, name, scientificName, field, pathogenGroup, citation, description);
        if (applied.IsFailure)
            return Result.Failure<Pathogen>(applied.Error!);

        pathogen.SetActive(isActive);
        return Result.Success(pathogen);
    }

    // Sửa mọi ô. Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey.
    public Result Update(
        string? code, string? name, string? scientificName, string? field, string? pathogenGroup, string? citation, string? description, bool isActive)
    {
        var applied = Apply(code, name, scientificName, field, pathogenGroup, citation, description);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        return Result.Success();
    }

    private Result Apply(string? code, string? name, string? scientificName, string? field, string? pathogenGroup, string? citation, string? description)
    {
        if (!CatalogUnits.TryNormalizeField(field, out var fieldCode))
            return Result.Failure(CatalogDomainErrors.FieldInvalid);

        if (!DiseaseChoices.PathogenGroups.TryNormalize(pathogenGroup, out var groupCode))
            return Result.Failure(CatalogDomainErrors.PathogenGroupInvalid);

        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        ScientificName = TextNormalizer.NormalizeOptional(scientificName);
        Field = fieldCode;
        PathogenGroup = groupCode;
        Citation = TextNormalizer.NormalizeOptional(citation);
        Description = TextNormalizer.NormalizeOptional(description);
        return Result.Success();
    }
}
