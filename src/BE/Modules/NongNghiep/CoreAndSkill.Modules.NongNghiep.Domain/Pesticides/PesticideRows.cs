using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;

// Một dòng hoạt chất của thuốc — bảng nong_nghiep.pesticide_ingredient (TBV-BR-03). Thuộc aggregate Pesticide: chỉ Pesticide tạo, sửa, gỡ nó. Gỡ là xoá mềm.
public sealed class PesticideIngredient : BaseEntity, ITenantScoped, ISortedRow
{
    public Guid TenantId { get; init; }

    public Guid PesticideId { get; private set; }

    // 1…n liên tục theo thứ tự nhập.
    public int SortOrder { get; private set; }

    public Guid ActiveIngredientId { get; private set; }

    public decimal? Content { get; private set; }

    public string Unit { get; private set; } = string.Empty;

    public bool IsMain { get; private set; }

    private PesticideIngredient()
    {
        // EF Core cần ctor không tham số.
    }

    internal static PesticideIngredient Create(Guid pesticideId, int sortOrder, IngredientInput input)
    {
        var row = new PesticideIngredient { PesticideId = pesticideId };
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

// Một dòng đối tượng phòng trừ của thuốc — bảng nong_nghiep.pesticide_target (TBV-BR-04). Nhóm, loài tuỳ chọn; dịch bệnh bắt buộc nhưng CHƯA có khoá ngoài vì chưa có
// tài nguyên Dịch bệnh, dịch hại (lượt sau thêm khoá ngoài và kiểm tồn tại).
public sealed class PesticideTarget : BaseEntity, ITenantScoped, ISortedRow
{
    public Guid TenantId { get; init; }

    public Guid PesticideId { get; private set; }

    public int SortOrder { get; private set; }

    public Guid? CropGroupId { get; private set; }

    public Guid? CropSpeciesId { get; private set; }

    public Guid DiseaseId { get; private set; }

    public int? PreHarvestDays { get; private set; }

    public int? ReentryDays { get; private set; }

    private PesticideTarget()
    {
        // EF Core cần ctor không tham số.
    }

    internal static PesticideTarget Create(Guid pesticideId, int sortOrder, PesticideTargetInput input)
    {
        var row = new PesticideTarget { PesticideId = pesticideId };
        row.Set(sortOrder, input);
        return row;
    }

    internal void Set(int sortOrder, PesticideTargetInput input)
    {
        SortOrder = sortOrder;
        CropGroupId = input.CropGroupId;
        CropSpeciesId = input.CropSpeciesId;
        DiseaseId = input.DiseaseId;
        PreHarvestDays = input.PreHarvestDays;
        ReentryDays = input.ReentryDays;
        IsDeleted = false;
    }
}
