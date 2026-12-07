using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.DiseaseLocations;

// Vị trí gây bệnh — bảng nong_nghiep.disease_location (spec/nong-nghiep/vi-tri-gay-benh/business-rules.md §5). Danh mục theo khuôn CatalogEntity; riêng vị trí chỉ có mô tả.
// Lĩnh vực KHÔNG nhập và KHÔNG có cột (VTG-BR-01): bảng hiển thị mặc định Trồng trọt, do truy vấn trả. Hình ảnh chưa có ở lượt này — cần tài nguyên tệp đính kèm.
public sealed class DiseaseLocation : CatalogEntity
{
    public const int DescriptionMaxLength = 1000;

    public string? Description { get; private set; }

    private DiseaseLocation()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<DiseaseLocation> Create(string? code, string? name, string? description, bool isActive = true)
    {
        var location = new DiseaseLocation();
        var applied = location.Apply(code, name, description);
        if (applied.IsFailure)
            return Result.Failure<DiseaseLocation>(applied.Error!);

        location.SetActive(isActive);
        return Result.Success(location);
    }

    // Sửa mọi ô. Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey (ADR-0178 quyết định 7).
    public Result Update(string? code, string? name, string? description, bool isActive)
    {
        var applied = Apply(code, name, description);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        return Result.Success();
    }

    private Result Apply(string? code, string? name, string? description)
    {
        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        Description = TextNormalizer.NormalizeOptional(description);
        return Result.Success();
    }
}
