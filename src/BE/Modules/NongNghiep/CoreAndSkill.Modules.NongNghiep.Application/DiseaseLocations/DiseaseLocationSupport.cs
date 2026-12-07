using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseLocations;

namespace CoreAndSkill.Modules.NongNghiep.Application.DiseaseLocations;

// Hình dạng một vị trí gây bệnh trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/disease-locations.md §1). `Field` luôn `CROP`
// (VTG-BR-01: không lưu, bảng hiển thị mặc định Trồng trọt). Hình ảnh chưa có ở lượt này.
public sealed record DiseaseLocationDto(
    Guid Id,
    string Code,
    string Name,
    string Field,
    string? Description,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của vị trí gây bệnh — card docs/contracts/du-an/disease-locations.md. Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class DiseaseLocationErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.DISEASE_LOCATION.NOT_FOUND", "Không tìm thấy vị trí gây bệnh.", ErrorType.NotFound);

    // VTG-AC-03.6 (CH-TB-06). messageParams: Name, DiseaseCount — số luôn có mặt, kể cả 0.
    public static readonly Error InUse = new(
        "NONGNGHIEP.DISEASE_LOCATION.IN_USE",
        "Vị trí gây bệnh {Name} đang được dùng ({DiseaseCount} dịch bệnh, dịch hại) nên không xoá được.",
        ErrorType.BusinessRule);
}

public static class DiseaseLocationRules
{
    public const int DescriptionMaxLength = DiseaseLocation.DescriptionMaxLength;

    // Cột riêng nối vào allowlist sortBy chung — không có.
    public static readonly IReadOnlyList<string> ExtraSortBy = [];

    public const string AuditSlug = "disease-location";
}

// Nơi đang dùng một vị trí — đủ cho messageParams của DiseaseLocationErrors.InUse.
public sealed record DiseaseLocationUsage(int DiseaseCount)
{
    public bool IsInUse => DiseaseCount > 0;
}

public interface IDiseaseLocationRepository : ICatalogRepository<DiseaseLocation>
{
    // Số dịch bệnh CHƯA XOÁ chọn vị trí này (kể cả dịch bệnh Ngừng hoạt động).
    Task<DiseaseLocationUsage> GetUsageAsync(Guid diseaseLocationId, CancellationToken ct);
}

// Không có bộ lọc riêng: tiêu chí là chính CatalogSearchCriteria.
public interface IDiseaseLocationQueryService : ICatalogQueryService<DiseaseLocationDto, CatalogSearchCriteria>
{
    Task<DiseaseLocationDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
