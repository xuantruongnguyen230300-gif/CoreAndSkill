using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Households;

// Hiện thực IHouseholdRepository. Bộ lọc đơn vị, xoá mềm và phạm vi nông hộ áp tự động qua DbContext. KHÔNG SaveChanges trừ SaveEarlyAsync (ngoại lệ có tên).
// Phép kiểm TRÙNG (mã, liên kết tài khoản) phải nhìn TOÀN đơn vị nên bỏ bộ lọc `HouseholdScope` — mỗi chỗ một dòng chú thích (ADR-0179 quyết định 4.4); quên bỏ thì phép kiểm
// thấy ít hơn và chỉ mục duy nhất của database chặn, ra lỗi khác mã mong muốn.
internal sealed class EfHouseholdRepository(NongNghiepDbContext db) : IHouseholdRepository
{
    public async Task AddAsync(Household household, CancellationToken ct)
        => await db.Households.AddAsync(household, ct);

    public Task<Household?> FindByIdAsync(Guid id, CancellationToken ct)
        => db.Households.FirstOrDefaultAsync(h => h.Id == id, ct);

    public void SetExpectedVersion(Household household, uint version)
    {
        var entry = db.Entry(household);
        entry.Property(e => e.Version).OriginalValue = version;

        // PUT thân y hệt bản đang lưu thì không cột nào đổi, EF bỏ qua câu UPDATE và phép so token cũng mất — version lệch lọt qua im lặng.
        // Đánh dấu updated_at đổi để lượt sửa luôn UPDATE dòng (và AuditInterceptor ghi lại người sửa, giờ sửa).
        entry.Property(e => e.UpdatedAt).IsModified = true;
    }

    public Task<bool> CodeTakenAsync(string code, Guid? excludeId, CancellationToken ct)
    {
        var key = CatalogEntity.ToCodeKey(code.Trim());
        return db.Households
            .AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]) // phép kiểm trùng phải nhìn toàn đơn vị
            .AnyAsync(h => h.CodeKey == key && (excludeId == null || h.Id != excludeId), ct);
    }

    public Task<bool> UserLinkedElsewhereAsync(Guid userId, Guid? excludeHouseholdId, CancellationToken ct)
        => db.Households
            .AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]) // liên kết trùng phải nhìn toàn đơn vị
            .AnyAsync(h => h.UserId == userId && (excludeHouseholdId == null || h.Id != excludeHouseholdId), ct);

    public async Task<IReadOnlySet<Guid>> GetLinkedUserIdsAsync(Guid? excludeHouseholdId, CancellationToken ct)
    {
        var ids = await db.Households
            .AsNoTracking()
            .IgnoreQueryFilters([HouseholdScopeFilters.FilterKey]) // ô chọn tài khoản phải bỏ mọi người đã liên kết, không chỉ hộ trong phạm vi
            .Where(h => h.UserId != null && (excludeHouseholdId == null || h.Id != excludeHouseholdId))
            .Select(h => h.UserId!.Value)
            .ToListAsync(ct);

        return ids.ToHashSet();
    }

    public async Task<ParentState?> FindGroupStateAsync(Guid groupId, CancellationToken ct)
    {
        var active = await db.ProductionGroups
            .AsNoTracking()
            .Where(g => g.Id == groupId)
            .Select(g => (bool?)g.IsActive)
            .SingleOrDefaultAsync(ct);

        return active is null ? null : new ParentState(active.Value);
    }

    public async Task<HouseholdUsage> GetUsageAsync(Guid householdId, CancellationToken ct)
    {
        // Vườn chưa xoá — kể cả vườn Ngừng hoạt động; chức vụ ban quản lý chưa gỡ.
        var plotCount = await db.Plots.AsNoTracking().CountAsync(p => p.HouseholdId == householdId, ct);
        var boardCount = await db.ManagementBoardMembers.AsNoTracking().CountAsync(m => m.HouseholdId == householdId, ct);

        return new HouseholdUsage(plotCount, boardCount);
    }

    public async Task RemoveBoardMembershipsAsync(Guid householdId, CancellationToken ct)
    {
        var members = await db.ManagementBoardMembers.Where(m => m.HouseholdId == householdId).ToListAsync(ct);
        foreach (var member in members)
            member.Remove();
    }

    // Ngoại lệ có tên của luật "repository không tự SaveChanges" (be-performance.md §2.1; ADR-0179 quyết định 1.3): lưu sớm trong giao dịch của TransactionBehavior để lượt thua
    // ca đua trên chỉ mục duy nhất nhận kết quả thay vì 500 ở commit. Lượt thua gỡ mọi thay đổi chưa lưu; handler trả Result thất bại NGAY.
    public async Task<HouseholdSaveConflict> SaveEarlyAsync(CancellationToken ct)
    {
        var violated = await UniqueViolations.TrySaveAsync(db, [UniqueViolations.HouseholdUserKey, UniqueViolations.HouseholdCodeKey], ct);

        return violated switch
        {
            null => HouseholdSaveConflict.None,
            UniqueViolations.HouseholdUserKey => HouseholdSaveConflict.Account,
            _ => HouseholdSaveConflict.Code,
        };
    }
}
