using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.InputSuppliers;

namespace CoreAndSkill.Modules.NongNghiep.Application.InputSuppliers;

// Hình dạng một doanh nghiệp vật tư đầu vào trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/input-suppliers.md §1).
public sealed record InputSupplierDto(
    Guid Id,
    string Code,
    string Name,
    string? Address,
    string? Phone,
    string? TaxCode,
    bool IsActive,
    string Source,
    string? LibraryKey,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của doanh nghiệp vật tư đầu vào — card docs/contracts/du-an/input-suppliers.md.
public static class InputSupplierErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.INPUT_SUPPLIER.NOT_FOUND", "Không tìm thấy doanh nghiệp vật tư đầu vào.", ErrorType.NotFound);

    // DNV-AC-02.5. messageParams: Name, PesticideCount, FertilizerCount — số luôn có mặt, kể cả 0.
    public static readonly Error InUse = new(
        "NONGNGHIEP.INPUT_SUPPLIER.IN_USE",
        "Doanh nghiệp vật tư {Name} đang được dùng ({PesticideCount} thuốc bảo vệ thực vật, {FertilizerCount} phân bón) nên không xoá được.",
        ErrorType.BusinessRule);
}

public static class InputSupplierRules
{
    public const int AddressMaxLength = InputSupplier.AddressMaxLength;
    public const int PhoneMaxLength = InputSupplier.PhoneMaxLength;
    public const int TaxCodeMaxLength = InputSupplier.TaxCodeMaxLength;

    // Cột riêng nối vào allowlist sortBy chung.
    public static readonly IReadOnlyList<string> ExtraSortBy = ["address", "phone"];

    public const string AuditSlug = "input-supplier";
}

// Nơi đang dùng một doanh nghiệp vật tư — đủ cho messageParams của InputSupplierErrors.InUse. Dòng giá ở ngân hàng giá và phiếu nhập kho thêm ở các lượt sau.
public sealed record InputSupplierUsage(int PesticideCount, int FertilizerCount)
{
    public bool IsInUse => PesticideCount > 0 || FertilizerCount > 0;
}

public interface IInputSupplierRepository : ICatalogRepository<InputSupplier>
{
    // Số thuốc và số phân bón chưa xoá của doanh nghiệp.
    Task<InputSupplierUsage> GetUsageAsync(Guid supplierId, CancellationToken ct);
}

// Không có bộ lọc riêng: tiêu chí là chính CatalogSearchCriteria.
public interface IInputSupplierQueryService : ICatalogQueryService<InputSupplierDto, CatalogSearchCriteria>
{
    Task<InputSupplierDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
