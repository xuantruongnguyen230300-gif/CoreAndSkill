using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.DiseaseRegulations;

// Hiện thực IDiseaseRegulationRepository — KHÔNG SaveChanges. Bộ lọc đơn vị và xoá mềm áp tự động qua DbContext. Quy định KHÔNG có cột nông hộ/nhóm nên bộ lọc HouseholdScope không áp.
internal sealed class EfDiseaseRegulationRepository(NongNghiepDbContext db) : IDiseaseRegulationRepository
{
    public async Task AddAsync(DiseaseRegulation regulation, CancellationToken ct)
        => await db.DiseaseRegulations.AddAsync(regulation, ct);

    public Task<DiseaseRegulation?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.DiseaseRegulations.FirstOrDefaultAsync(r => r.Id == id, ct);

    public void SetExpectedVersion(DiseaseRegulation regulation, uint version)
    {
        var entry = db.Entry(regulation);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<bool> NameTakenAsync(string name, Guid? excludeId, CancellationToken ct)
    {
        var key = DiseaseRegulation.ToNameKey(name);
        return db.DiseaseRegulations
            .AsNoTracking()
            .AnyAsync(r => r.NameKey == key && (excludeId == null || r.Id != excludeId), ct);
    }

    public Task<ParentState?> FindDiseaseAsync(Guid diseaseId, CancellationToken ct)
        => db.Diseases
            .AsNoTracking()
            .Where(d => d.Id == diseaseId)
            .Select(d => new ParentState(d.IsActive))
            .SingleOrDefaultAsync(ct);
}

