using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;

// Lưu lượt sao chép — ngoại lệ có tên của luật "repository không tự SaveChangesAsync" (ADR-0178 quyết định 8; docs/quy-uoc/be-performance.md §2.1).
// Mọi tài nguyên của module dùng chung MỘT NongNghiepDbContext nên một điểm lưu là đủ cho cả chuỗi cha–con.
internal sealed class EfLibraryStoreSession(NongNghiepDbContext db) : ILibraryStoreSession
{
    public Task<bool> FlushAsync(CancellationToken ct) => UniqueViolations.TrySaveLibraryAsync(db, ct);
}
