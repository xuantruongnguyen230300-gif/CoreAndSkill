using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Pathogens;

namespace CoreAndSkill.Modules.NongNghiep.Application.Pathogens;

// Hình dạng một tác nhân gây hại trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/pathogens.md §1). Hình ảnh, tài liệu pdf chưa có ở lượt này.
public sealed record PathogenDto(
    Guid Id,
    string Code,
    string Name,
    string? ScientificName,
    string Field,
    string PathogenGroup,
    string? Citation,
    string? Description,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của tác nhân gây hại — card docs/contracts/du-an/pathogens.md. Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class PathogenErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.PATHOGEN.NOT_FOUND", "Không tìm thấy tác nhân gây hại.", ErrorType.NotFound);

    // TNH-AC-03.6 (CH-TB-06). messageParams: Name, DiseaseCount — số luôn có mặt, kể cả 0.
    public static readonly Error InUse = new(
        "NONGNGHIEP.PATHOGEN.IN_USE",
        "Tác nhân gây hại {Name} đang được dùng ({DiseaseCount} dịch bệnh, dịch hại) nên không xoá được.",
        ErrorType.BusinessRule);
}

public static class PathogenRules
{
    public const int ScientificNameMaxLength = Pathogen.ScientificNameMaxLength;
    public const int CitationMaxLength = Pathogen.CitationMaxLength;
    public const int DescriptionMaxLength = Pathogen.DescriptionMaxLength;

    // Cột riêng nối vào allowlist sortBy chung.
    public static readonly IReadOnlyList<string> ExtraSortBy = ["scientificName", "pathogenGroup"];

    public const string AuditSlug = "pathogen";
}

// Nơi đang dùng một tác nhân — đủ cho messageParams của PathogenErrors.InUse.
public sealed record PathogenUsage(int DiseaseCount)
{
    public bool IsInUse => DiseaseCount > 0;
}

// Tiêu chí danh sách: bộ lọc chung và bộ lọc riêng `pathogenGroup` (mã).
public sealed record PathogenSearchCriteria(CatalogSearchCriteria Base, string? PathogenGroup);

public interface IPathogenRepository : ICatalogRepository<Pathogen>
{
    // Số dịch bệnh CHƯA XOÁ chọn tác nhân này (kể cả dịch bệnh Ngừng hoạt động).
    Task<PathogenUsage> GetUsageAsync(Guid pathogenId, CancellationToken ct);
}

public interface IPathogenQueryService : ICatalogQueryService<PathogenDto, PathogenSearchCriteria>
{
    Task<PathogenDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
