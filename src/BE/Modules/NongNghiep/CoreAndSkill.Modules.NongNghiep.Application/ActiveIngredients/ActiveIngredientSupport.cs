using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;

namespace CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;

// Hình dạng một hoạt chất / thành phần trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/active-ingredients.md §1).
public sealed record ActiveIngredientDto(
    Guid Id,
    string Code,
    string Name,
    string? MaterialGroup,
    string? MaterialClass,
    string? Citation,
    string? ControlStatus,
    string? Description,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của hoạt chất / thành phần — card docs/contracts/du-an/active-ingredients.md. Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class ActiveIngredientErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.ACTIVE_INGREDIENT.NOT_FOUND", "Không tìm thấy hoạt chất / thành phần.", ErrorType.NotFound);

    // HC-AC-03.6. messageParams: Name, PesticideCount, FertilizerCount, PriceCount — số luôn có mặt, kể cả 0.
    public static readonly Error InUse = new(
        "NONGNGHIEP.ACTIVE_INGREDIENT.IN_USE",
        "Hoạt chất / thành phần {Name} đang được dùng ({PesticideCount} thuốc bảo vệ thực vật, {FertilizerCount} phân bón, {PriceCount} dòng giá ở ngân hàng giá) nên không xoá được.",
        ErrorType.BusinessRule);
}

public static class ActiveIngredientRules
{
    public const int CitationMaxLength = ActiveIngredient.CitationMaxLength;
    public const int DescriptionMaxLength = ActiveIngredient.DescriptionMaxLength;

    // Cột riêng nối vào allowlist sortBy chung.
    public static readonly IReadOnlyList<string> ExtraSortBy = ["materialGroup", "materialClass", "controlStatus"];

    public const string AuditSlug = "active-ingredient";
}

// Nơi đang dùng một hoạt chất qua dòng con của thuốc, phân bón. messageParams của ActiveIngredientErrors.InUse còn có PriceCount (dòng giá ở ngân hàng giá, hỏi qua IPriceBankUsage).
public sealed record ActiveIngredientUsage(int PesticideCount, int FertilizerCount)
{
    public bool IsInUse => PesticideCount > 0 || FertilizerCount > 0;
}

// Tiêu chí danh sách: bộ lọc chung và hai bộ lọc riêng `materialGroup`, `materialClass` (mã).
public sealed record ActiveIngredientSearchCriteria(CatalogSearchCriteria Base, string? MaterialGroup, string? MaterialClass);

public interface IActiveIngredientRepository : ICatalogRepository<ActiveIngredient>
{
    // Số thuốc và số phân bón CHƯA XOÁ có dòng trỏ tới hoạt chất — mỗi thuốc / phân bón đếm một lần.
    Task<ActiveIngredientUsage> GetUsageAsync(Guid activeIngredientId, CancellationToken ct);
}

public interface IActiveIngredientQueryService : ICatalogQueryService<ActiveIngredientDto, ActiveIngredientSearchCriteria>
{
    Task<ActiveIngredientDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
