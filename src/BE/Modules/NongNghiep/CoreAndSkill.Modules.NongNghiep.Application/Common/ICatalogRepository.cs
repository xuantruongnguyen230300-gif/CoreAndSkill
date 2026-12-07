using CoreAndSkill.Modules.NongNghiep.Domain.Common;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Repository CHUNG của mọi bảng danh mục — KHÔNG SaveChanges: giao dịch do TransactionBehavior quyết (docs/quy-uoc/be-cqrs-handler.md §3.1). Mỗi tài nguyên
// khai interface riêng kế thừa cái này và thêm câu hỏi riêng (đếm nơi dùng, tìm bản cha). Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext.
public interface ICatalogRepository<TEntity>
    where TEntity : CatalogEntity
{
    Task AddAsync(TEntity entity, CancellationToken ct);

    // Bản ghi được theo dõi để ghi; null khi không có, đã xoá hay của đơn vị khác.
    Task<TEntity?> FindByIdAsync(Guid id, CancellationToken ct);

    // Đặt token đồng thời mà người dùng đang giữ làm giá trị gốc — lệch với xmin thì lượt lưu ném DbUpdateConcurrencyException.
    void SetExpectedVersion(TEntity entity, uint version);

    // Mã (đã cắt khoảng trắng) trùng một bản CHƯA XOÁ khác của đơn vị, không phân biệt hoa thường (CH-BR-05). `excludeId`: bản đang sửa.
    Task<bool> CodeTakenAsync(string code, Guid? excludeId, CancellationToken ct);

    // Trong các mã đã cho, những mã trùng một bản chưa xoá của đơn vị — trả đúng chuỗi mã đã đưa vào.
    Task<IReadOnlyList<string>> FindTakenCodesAsync(IReadOnlyCollection<string> codes, CancellationToken ct);
}
