using CoreAndSkill.Core.Application.Import;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Core.Infrastructure.Import;

// HUỶ THEO DÕI thay đổi của MỘT dòng nhập — docs/wiki-core/be/15-import-export.md §4.2, §6.1. Mọi DbContext đã đăng ký (Core
// và mọi module) — cùng tập với IUnitOfWork.
//
// Việc LƯU dòng không còn ở đây: mỗi dòng là một LỆNH TẠO gửi qua pipeline MediatR, TransactionBehavior của chính lệnh commit
// (ADR-0158 quyết định 1). Tên lớp giữ nguyên vì tài liệu neo vào nó.
//
// DiscardTrackedChanges gỡ MỌI entity khỏi bộ theo dõi (ChangeTracker.Clear): lệnh hỏng giữa chừng không để entity Added của
// dòng lỗi lại cho dòng sau, entity Modified không để lại trạng thái bẩn, và bộ theo dõi không phình theo số dòng đã đi qua.
// An toàn vì bộ chạy nhập KHÔNG giữ entity nào cần sống qua dòng — mỗi dòng là một đơn vị độc lập, và trạng thái việc được
// ghi bằng câu lệnh riêng (EfJobRepository).
internal sealed class EfImportRowWriter(IEnumerable<DbContext> contexts) : IImportRowWriter
{
    private readonly IReadOnlyList<DbContext> _contexts = contexts.ToList();

    public void DiscardTrackedChanges()
    {
        foreach (var context in _contexts)
            context.ChangeTracker.Clear();
    }
}
