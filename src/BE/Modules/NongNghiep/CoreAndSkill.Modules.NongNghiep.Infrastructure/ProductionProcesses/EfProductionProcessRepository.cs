using CoreAndSkill.Modules.NongNghiep.Application.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ProductionProcesses;

// Hiện thực IProductionProcessRepository — KHÔNG SaveChanges. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext. Quy trình KHÔNG có cột nông hộ/nhóm nên bộ lọc HouseholdScope không áp:
// quy trình là dữ liệu chung của đơn vị.
internal sealed class EfProductionProcessRepository(NongNghiepDbContext db) : IProductionProcessRepository
{
    public async Task AddAsync(ProductionProcess process, CancellationToken ct)
        => await db.ProductionProcesses.AddAsync(process, ct);

    public async Task AddVersionAsync(ProductionProcessVersion version, CancellationToken ct)
        => await db.ProductionProcessVersions.AddAsync(version, ct);

    // Include có lọc: chỉ nút của BẢN ĐANG SOẠN (version_no = 0). Nút của các phiên bản có thể rất nhiều và không bao giờ sửa — không nạp.
    public Task<ProductionProcess?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.ProductionProcesses
            .Include(p => p.Items.Where(item => item.VersionNo == 0 && !item.IsDeleted))
            .FirstOrDefaultAsync(p => p.Id == id, ct);

    public void SetExpectedVersion(ProductionProcess process, uint version)
    {
        var entry = db.Entry(process);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<bool> NameTakenAsync(string name, Guid? excludeId, CancellationToken ct)
    {
        var key = ProductionProcess.ToNameKey(name);
        return db.ProductionProcesses
            .AsNoTracking()
            .AnyAsync(p => p.NameKey == key && (excludeId == null || p.Id != excludeId), ct);
    }

    public Task<ProcessSpeciesState?> FindSpeciesAsync(Guid speciesId, CancellationToken ct)
        => db.CropSpecies
            .AsNoTracking()
            .Where(s => s.Id == speciesId)
            .Select(s => new ProcessSpeciesState(s.Id, s.Name, s.IsActive, s.BaseUnit))
            .SingleOrDefaultAsync(ct);

    public Task<ProcessSpeciesState?> FindSpeciesByLibraryKeyAsync(string libraryKey, CancellationToken ct)
        => db.CropSpecies
            .AsNoTracking()
            .Where(s => s.LibraryKey == libraryKey)
            .Select(s => new ProcessSpeciesState(s.Id, s.Name, s.IsActive, s.BaseUnit))
            .SingleOrDefaultAsync(ct);

    public Task<ProcessVarietyState?> FindVarietyAsync(Guid varietyId, CancellationToken ct)
        => db.CropVarieties
            .AsNoTracking()
            .Where(v => v.Id == varietyId)
            .Select(v => new ProcessVarietyState(v.CropSpeciesId, v.IsActive))
            .SingleOrDefaultAsync(ct);

    public Task<int> CountUsingVarietyAsync(Guid varietyId, CancellationToken ct)
        => db.ProductionProcesses
            .AsNoTracking()
            .CountAsync(p => p.CropVarietyId == varietyId, ct);

    // Phiên bản và nút của phiên bản không nằm trong aggregate đã nạp (Include có lọc ở trên) — nạp riêng rồi đánh dấu xoá mềm cùng giao dịch.
    public async Task RemoveSnapshotsAsync(Guid processId, CancellationToken ct)
    {
        var versions = await db.ProductionProcessVersions.Where(v => v.ProcessId == processId).ToListAsync(ct);
        foreach (var version in versions)
            version.Remove();

        var items = await db.ProductionProcessItems.Where(i => i.ProcessId == processId && i.VersionNo > 0).ToListAsync(ct);
        foreach (var item in items)
            item.IsDeleted = true;
    }
}

