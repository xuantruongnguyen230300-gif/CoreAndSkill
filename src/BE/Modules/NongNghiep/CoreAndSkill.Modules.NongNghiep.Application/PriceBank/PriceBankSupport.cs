using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.PriceBank;

namespace CoreAndSkill.Modules.NongNghiep.Application.PriceBank;

// Hình dạng một dòng giá trên dây — danh sách và chi tiết dùng CHUNG một DTO (card docs/contracts/du-an/price-bank.md §0). Mã, tên, phân loại, đơn vị tính, doanh nghiệp là của VẬT TƯ,
// đọc ghép lúc truy vấn (hiện hành — NHG-BR-04).
public sealed record PriceBankItemDto(
    Guid Id,
    string MaterialGroup,
    Guid MaterialId,
    string MaterialCode,
    string MaterialName,
    string? MaterialClass,
    bool MaterialIsActive,
    string? Unit,
    Guid? SupplierId,
    string? SupplierCode,
    string? SupplierName,
    decimal UnitPrice,
    string? Note,
    bool IsActive,
    DateTimeOffset? CreatedAt,
    string? CreatedBy,
    DateTimeOffset? UpdatedAt,
    string? UpdatedBy,
    string Version);

// Catalog lỗi riêng của Ngân hàng giá — card docs/contracts/du-an/price-bank.md. Khuôn NONGNGHIEP.<TÀI NGUYÊN>.<LÝ DO>.
public static class PriceBankErrors
{
    public static readonly Error NotFound = new(
        "NONGNGHIEP.PRICE_BANK.NOT_FOUND", "Không tìm thấy dòng giá.", ErrorType.NotFound);

    // Ba lỗi của ô Vật tư — fieldErrors["MaterialId"] (cột `materialCode` ở đường nhập tệp).
    public static readonly Error MaterialNotFound = new(
        "NONGNGHIEP.PRICE_BANK.MATERIAL_NOT_FOUND", "Không tìm thấy vật tư trong nhóm đã chọn.", ErrorType.BusinessRule);

    public static readonly Error MaterialInactive = new(
        "NONGNGHIEP.PRICE_BANK.MATERIAL_INACTIVE", "Vật tư đã ngừng hoạt động.", ErrorType.BusinessRule);

    // NHG-BR-02 → CH-TB-12 ("vật tư này đã có giá").
    public static readonly Error MaterialPriced = new(
        "NONGNGHIEP.PRICE_BANK.MATERIAL_PRICED", "Vật tư này đã có giá.", ErrorType.BusinessRule);
}

public static class PriceBankRules
{
    public const int NoteMaxLength = PriceBankItem.NoteMaxLength;

    // Allowlist sortBy RIÊNG của Ngân hàng giá (không có `source` — dòng giá không có nguồn dữ liệu); mặc định `code` = mã vật tư.
    public static readonly IReadOnlyList<string> SortByAllowlist = ["code", "name", "materialGroup", "materialClass", "unit", "unitPrice", "isActive"];

    public const string DefaultSortBy = "code";

    public const string AuditSlug = "price-bank";
}

// Vật tư mà một dòng giá trỏ tới: id và cờ Hoạt động.
public sealed record PriceMaterialRef(Guid Id, bool IsActive);

// Tiêu chí danh sách đã qua kiểm. SearchText khớp một phần mã HOẶC tên của vật tư, không phân biệt hoa thường và dấu (CH-BR-09).
public sealed record PriceBankSearchCriteria(
    int Page,
    int PageSize,
    string SortBy,
    bool SortDescending,
    string? SearchText,
    bool? IsActive,
    string? MaterialGroup,
    string? MaterialClass);

public interface IPriceBankRepository
{
    Task AddAsync(PriceBankItem item, CancellationToken ct);

    // Dòng giá được theo dõi để ghi; null khi không có, đã xoá hay của đơn vị khác.
    Task<PriceBankItem?> FindByIdAsync(Guid id, CancellationToken ct);

    // Đặt token đồng thời mà người dùng đang giữ làm giá trị gốc — lệch với xmin thì lượt lưu ném DbUpdateConcurrencyException.
    void SetExpectedVersion(PriceBankItem item, uint version);

    // Vật tư đã có một dòng giá CHƯA XOÁ (NHG-BR-02).
    Task<bool> HasPriceAsync(string materialGroup, Guid materialId, CancellationToken ct);
}

// Seam tra vật tư đa hình của Ngân hàng giá: năm danh mục, một hỏi "có không, còn Hoạt động không". Bộ lọc đơn vị và xoá mềm áp tự động. Hiện thực ở Infrastructure.
public interface IPriceMaterialReader
{
    // null khi vật tư không có trong nhóm đó (hay đã xoá, của đơn vị khác).
    Task<PriceMaterialRef?> FindAsync(string materialGroup, Guid materialId, CancellationToken ct);

    // Theo MÃ vật tư trong nhóm (không phân biệt hoa thường, bỏ khoảng trắng hai đầu) — cho đường nhập tệp.
    Task<PriceMaterialRef?> FindByCodeAsync(string materialGroup, string code, CancellationToken ct);
}

// Số dòng giá CHƯA XOÁ trỏ tới một vật tư — dùng ở handler xoá của năm danh mục vật tư (`PriceCount` của IN_USE). Mỗi vật tư tối đa một dòng (NHG-BR-02) nên số này là 0 hay 1.
public interface IPriceBankUsage
{
    Task<int> CountAsync(string materialGroup, Guid materialId, CancellationToken ct);
}

public interface IPriceBankQueryService : ICatalogQueryService<PriceBankItemDto, PriceBankSearchCriteria>
{
    Task<PriceBankItemDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
