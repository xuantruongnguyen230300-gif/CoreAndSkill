using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;

namespace CoreAndSkill.Modules.NongNghiep.Domain.DiseaseRegulations;

// Quy định xử lý dịch bệnh, dịch hại — bảng nong_nghiep.disease_regulation (spec/nong-nghiep/quy-dinh-dich-benh/business-rules.md §6; card docs/contracts/du-an/disease-regulations.md). Văn bản hướng dẫn cách xử lý
// một loại dịch bệnh cho một loài (tuỳ chọn gắn dịch bệnh, tiêu chuẩn), để người làm mùa vụ TRA CỨU (QD-BR-05). KHÔNG phải danh mục theo khuôn CatalogEntity: không mã, không nguồn, không thư viện mẫu.
// Chỉ có TÊN — duy nhất trong đơn vị không phân biệt hoa thường và dấu (P2-Q31) nên mang NameKey. Tệp đính kèm chưa có ở lượt này (card §đầu). Việc kiểm "loài, dịch bệnh có thật, còn Hoạt động",
// "tên không trùng", "mùa vụ đang chọn" là của handler (cần đọc nơi khác).
public sealed class DiseaseRegulation : BaseEntity, ITenantScoped
{
    public const int NameMaxLength = 200;
    public const int DescriptionMaxLength = 1000;

    public Guid TenantId { get; init; }

    public string Name { get; private set; } = string.Empty;

    // Dạng gập (không dấu, chữ thường) của Name — chỉ để index duy nhất; không bao giờ hiển thị hay nhận từ ngoài.
    public string NameKey { get; private set; } = string.Empty;

    public string Field { get; private set; } = CatalogUnits.FieldCrop;

    public Guid CropSpeciesId { get; private set; }

    public Guid? DiseaseId { get; private set; }

    public string? Standard { get; private set; }

    public string Description { get; private set; } = string.Empty;

    public bool IsActive { get; private set; } = true;

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private DiseaseRegulation()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<DiseaseRegulation> Create(
        string? name,
        string? field,
        Guid cropSpeciesId,
        Guid? diseaseId,
        string? standard,
        string? description,
        bool isActive = true)
    {
        var regulation = new DiseaseRegulation();
        var applied = regulation.Apply(name, field, cropSpeciesId, diseaseId, standard, description);
        if (applied.IsFailure)
            return Result.Failure<DiseaseRegulation>(applied.Error!);

        regulation.IsActive = isActive;
        return Result.Success(regulation);
    }

    // Sửa mọi ô TRỪ trạng thái (bật/tắt là SetActive, quyền riêng `update-status`). Thất bại thì KHÔNG đổi gì.
    public Result Update(string? name, string? field, Guid cropSpeciesId, Guid? diseaseId, string? standard, string? description)
        => Apply(name, field, cropSpeciesId, diseaseId, standard, description);

    public void SetActive(bool isActive) => IsActive = isActive;

    // Xoá mềm giải phóng tên (index duy nhất lọc is_deleted = false). Việc chặn "mùa vụ đang chọn" là của handler.
    public void Remove() => IsDeleted = true;

    // Tên + dạng gập — dùng ở truy vấn kiểm trùng tên để hai bên không lệch.
    public static string ToNameKey(string? name) => TextFolding.Fold(TextNormalizer.CollapseWhitespace(name));

    private Result Apply(string? name, string? field, Guid cropSpeciesId, Guid? diseaseId, string? standard, string? description)
    {
        var normalizedName = TextNormalizer.CollapseWhitespace(name);
        if (normalizedName.Length == 0)
            return Result.Failure(CatalogDomainErrors.NameRequired);

        if (!CatalogUnits.TryNormalizeField(field, out var fieldCode))
            return Result.Failure(CatalogDomainErrors.FieldInvalid);

        if (cropSpeciesId == Guid.Empty || diseaseId == Guid.Empty)
            return Result.Failure(CatalogDomainErrors.ParentRequired);

        string? standardCode = null;
        if (!string.IsNullOrWhiteSpace(standard))
        {
            if (!ProductionStandards.Choices.TryNormalize(standard, out var normalized))
                return Result.Failure(ProductionGroupDomainErrors.StandardInvalid);

            standardCode = normalized;
        }

        var text = TextNormalizer.NormalizeOptional(description);
        if (text is null)
            return Result.Failure(DiseaseRegulationDomainErrors.DescriptionRequired);

        Name = normalizedName;
        NameKey = ToNameKey(normalizedName);
        Field = fieldCode;
        CropSpeciesId = cropSpeciesId;
        DiseaseId = diseaseId;
        Standard = standardCode;
        Description = text;
        return Result.Success();
    }
}

public static class DiseaseRegulationDomainErrors
{
    // Loại BusinessRule — lỗi nhập liệu người dùng thấy do validator của lệnh bắt trước (như CatalogDomainErrors).
    public static readonly Error DescriptionRequired = new(
        "NONGNGHIEP.DISEASE_REGULATION.DESCRIPTION_REQUIRED", "Mô tả quy định bắt buộc.", ErrorType.BusinessRule);
}
