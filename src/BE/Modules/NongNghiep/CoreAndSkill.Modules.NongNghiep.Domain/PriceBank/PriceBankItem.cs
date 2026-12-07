using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.PriceBank;

// Một dòng giá của Ngân hàng giá — bảng nong_nghiep.price_bank_item (spec/nong-nghiep/ngan-hang-gia/business-rules.md §5). KHÔNG phải danh mục theo khuôn CatalogEntity: không mã, không tên,
// không nguồn dữ liệu, không thư viện — mã và tên là của VẬT TƯ (NHG-BR-01…02). Mỗi dòng = một vật tư thuộc một trong năm danh mục + một đơn giá (đồng, nguyên, không âm).
// `material_id` là id ĐA HÌNH theo nhóm — không khoá ngoại (spec §5), việc "vật tư có thật, còn Hoạt động" là của handler; xoá vật tư đang có giá bị chặn ở handler xoá của vật tư (IN_USE).
// Sửa chỉ đổi đơn giá, ghi chú, cờ Hoạt động (NHG-AC-03.2); không lưu lịch sử giá (NHG-BR-02).
public sealed class PriceBankItem : BaseEntity, ITenantScoped
{
    public const int NoteMaxLength = 500;

    public Guid TenantId { get; init; }

    public string MaterialType { get; private set; } = string.Empty;

    public Guid MaterialId { get; private set; }

    public decimal UnitPrice { get; private set; }

    public string? Note { get; private set; }

    public bool IsActive { get; private set; } = true;

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private PriceBankItem()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<PriceBankItem> Create(string? materialGroup, Guid materialId, decimal unitPrice, string? note, bool isActive = true)
    {
        if (!DiseaseChoices.PriceMaterialGroups.TryNormalize(materialGroup, out var groupCode))
            return Result.Failure<PriceBankItem>(CatalogDomainErrors.MaterialGroupInvalid);

        if (materialId == Guid.Empty)
            return Result.Failure<PriceBankItem>(CatalogDomainErrors.ParentRequired);

        if (!IsValidPrice(unitPrice))
            return Result.Failure<PriceBankItem>(CatalogDomainErrors.UnitPriceInvalid);

        var item = new PriceBankItem
        {
            MaterialType = groupCode,
            MaterialId = materialId,
            UnitPrice = unitPrice,
            Note = TextNormalizer.NormalizeOptional(note),
            IsActive = isActive,
        };
        return Result.Success(item);
    }

    // Sửa đơn giá, ghi chú, cờ Hoạt động. Thất bại thì KHÔNG đổi gì.
    public Result Update(decimal unitPrice, string? note, bool isActive)
    {
        if (!IsValidPrice(unitPrice))
            return Result.Failure(CatalogDomainErrors.UnitPriceInvalid);

        UnitPrice = unitPrice;
        Note = TextNormalizer.NormalizeOptional(note);
        IsActive = isActive;
        return Result.Success();
    }

    // Xoá mềm dòng giá — vật tư vẫn còn ở danh mục của nó (NHG-AC-03.4).
    public void Remove() => IsDeleted = true;

    public static bool IsValidPrice(decimal unitPrice)
        => unitPrice >= 0 && unitPrice <= DiseaseChoices.MaxUnitPrice && decimal.Truncate(unitPrice) == unitPrice;
}
