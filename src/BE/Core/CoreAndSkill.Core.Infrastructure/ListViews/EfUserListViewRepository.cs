using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.ListViews;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Domain.ListViews;
using CoreAndSkill.Core.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Core.Infrastructure.ListViews;

// Hiện thực IUserListViewRepository — docs/contracts/list-views.md, ADR-0134. Đơn vị và xoá mềm do bộ lọc truy vấn của
// CoreDbContext lo; người dùng do tham số userId (handler lấy từ phiên — luật S32).
internal sealed class EfUserListViewRepository(CoreDbContext db) : IUserListViewRepository
{
    public Task<string?> FindDocumentAsync(Guid userId, string listKey, CancellationToken ct)
        => db.UserListViews
            .AsNoTracking()
            .Where(v => v.UserId == userId && v.ListKey == listKey)
            .Select(v => (string?)v.Document)
            .FirstOrDefaultAsync(ct);

    public Task<UserListView?> FindForUpdateAsync(Guid userId, string listKey, CancellationToken ct)
        => db.UserListViews.FirstOrDefaultAsync(v => v.UserId == userId && v.ListKey == listKey, ct);

    public Task<int> CountAsync(Guid userId, CancellationToken ct)
        => db.UserListViews.CountAsync(v => v.UserId == userId, ct);

    public async Task<Result> AddNewAsync(UserListView view, CancellationToken ct)
    {
        db.UserListViews.Add(view);

        // Lượt kia chưa commit nên FindForUpdateAsync thấy "chưa có dòng", và INSERT vỡ chỉ mục duy nhất ngay khi lượt kia
        // commit. Chỉ đúng chỉ mục này thành CONFLICT; mọi lỗi lưu khác đi tiếp ra 500. Dòng hỏng gỡ khỏi bộ theo dõi
        // (luật E19) để lượt commit sau đó của UnitOfWork không thử ghi lại nó.
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex) when (UniqueViolations.IsOn(ex, UniqueViolations.UserListViewKey))
        {
            db.Entry(view).State = EntityState.Detached;
            return Result.Failure(CommonErrors.ConcurrencyConflict);
        }

        return Result.Success();
    }
}
