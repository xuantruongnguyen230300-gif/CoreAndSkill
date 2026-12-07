using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;

// Hoạt chất / thành phần — bảng nong_nghiep.active_ingredient (spec/nong-nghiep/hoat-chat/business-rules.md §5). Hoạt chất của thuốc hay thành phần của phân bón;
// thuộc một nhóm vật tư và một phân loại của nhóm đó (cả hai tuỳ chọn), có tình trạng kiểm soát. Lĩnh vực (HC-BR-04, một giá trị) không lưu.
// Việc chặn xoá "đang được dùng" (thuốc, phân bón) là của handler.
public sealed class ActiveIngredient : CatalogEntity
{
    public const int CitationMaxLength = 500;
    public const int DescriptionMaxLength = 1000;

    public string? MaterialGroup { get; private set; }

    public string? MaterialClass { get; private set; }

    public string? ControlStatus { get; private set; }

    public string? Citation { get; private set; }

    public string? Description { get; private set; }

    private ActiveIngredient()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<ActiveIngredient> Create(
        string? code,
        string? name,
        string? materialGroup,
        string? materialClass,
        string? citation,
        string? controlStatus,
        string? description,
        bool isActive = true)
    {
        var entity = new ActiveIngredient();
        var applied = entity.Apply(code, name, materialGroup, materialClass, citation, controlStatus, description);
        if (applied.IsFailure)
            return Result.Failure<ActiveIngredient>(applied.Error!);

        entity.SetActive(isActive);
        return Result.Success(entity);
    }

    // Sửa mọi ô. Thất bại thì KHÔNG đổi gì. Không đụng Source, LibraryKey.
    public Result Update(
        string? code,
        string? name,
        string? materialGroup,
        string? materialClass,
        string? citation,
        string? controlStatus,
        string? description,
        bool isActive)
    {
        var applied = Apply(code, name, materialGroup, materialClass, citation, controlStatus, description);
        if (applied.IsFailure)
            return applied;

        SetActive(isActive);
        return Result.Success();
    }

    private Result Apply(
        string? code, string? name, string? materialGroup, string? materialClass, string? citation, string? controlStatus, string? description)
    {
        // Ô chọn tuỳ chọn: trống là null; có chữ thì phải thuộc miền (mã hay nhãn) và được chuẩn hoá về mã.
        var group = TextNormalizer.NormalizeOptional(materialGroup);
        string? groupCode = null;
        if (group is not null)
        {
            if (!MaterialChoices.MaterialGroups.TryNormalize(group, out var normalizedGroup))
                return Result.Failure(CatalogDomainErrors.MaterialGroupInvalid);

            groupCode = normalizedGroup;
        }

        // HC-BR-02: phân loại thuộc đúng nhóm đã chọn; chưa chọn nhóm thì không có phân loại nào hợp lệ.
        var materialClassText = TextNormalizer.NormalizeOptional(materialClass);
        string? classCode = null;
        if (materialClassText is not null)
        {
            var allowed = MaterialChoices.ClassesOf(groupCode);
            if (allowed is null || !allowed.TryNormalize(materialClassText, out var normalizedClass))
                return Result.Failure(CatalogDomainErrors.MaterialClassInvalid);

            classCode = normalizedClass;
        }

        var status = TextNormalizer.NormalizeOptional(controlStatus);
        string? statusCode = null;
        if (status is not null)
        {
            if (!MaterialChoices.ControlStatuses.TryNormalize(status, out var normalizedStatus))
                return Result.Failure(CatalogDomainErrors.ControlStatusInvalid);

            statusCode = normalizedStatus;
        }

        var named = SetCodeAndName(code, name);
        if (named.IsFailure)
            return named;

        MaterialGroup = groupCode;
        MaterialClass = classCode;
        ControlStatus = statusCode;
        Citation = TextNormalizer.NormalizeOptional(citation);
        Description = TextNormalizer.NormalizeOptional(description);
        return Result.Success();
    }
}
