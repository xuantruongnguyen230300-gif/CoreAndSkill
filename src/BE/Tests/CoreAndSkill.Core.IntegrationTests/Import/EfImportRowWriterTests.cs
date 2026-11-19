using CoreAndSkill.Core.Infrastructure.Import;
using Microsoft.EntityFrameworkCore;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Import;

// docs/wiki-core/be/15-import-export.md §4.2, §6.1. Phần CƠ CHẾ của việc huỷ theo dõi — dùng một DbContext có ChangeTracker thật
// nhưng không database. Việc LƯU dòng không còn ở đây (mỗi dòng là một lệnh tạo, TransactionBehavior của lệnh commit — ADR-0158
// quyết định 1), nên chỉ còn việc huỷ.
//
// Thứ test này KHÔNG chứng minh: dòng lỗi nằm GIỮA các dòng đúng thật sự không có trong bảng. Đó là
// ImportJobDatabaseTests.MiddleErrorRow_IsNotInTheDatabase_AndTheRowsAroundItAre (RequiresDocker) — không có test đó thì cơ chế
// có thể bị gỡ trong một lần tái cấu trúc mà không ai biết (§4.2 "Test bắt buộc").
public class EfImportRowWriterTests
{
    private sealed class ProbeRow
    {
        public Guid Id { get; set; } = Guid.NewGuid();

        public string Name { get; set; } = string.Empty;
    }

    private sealed class ProbeContext(DbContextOptions<ProbeContext> options) : DbContext(options)
    {
        public DbSet<ProbeRow> Rows => Set<ProbeRow>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
            => modelBuilder.Entity<ProbeRow>().HasKey(r => r.Id);
    }

    private static ProbeContext NewContext()
        => new(new DbContextOptionsBuilder<ProbeContext>().UseNpgsql("Host=127.0.0.1;Port=1;Database=x;Username=x;Password=x").Options);

    [Fact]
    public void Discard_DetachesEveryPendingEntity_OfEveryContext()
    {
        using var first = NewContext();
        using var second = NewContext();
        first.Rows.Add(new ProbeRow());
        first.Rows.Add(new ProbeRow());
        second.Rows.Add(new ProbeRow());

        new EfImportRowWriter([first, second]).DiscardTrackedChanges();

        first.ChangeTracker.Entries().ShouldBeEmpty();
        second.ChangeTracker.Entries().ShouldBeEmpty();
    }

    // Bẫy §4.2 viết thành kịch bản: dòng 5 thêm entity rồi bị coi là lỗi; nếu KHÔNG huỷ, entity đó vẫn nằm trong bộ theo
    // dõi và bị ghi cùng dòng 6.
    [Fact]
    public void TheTrap_AnEntityOfAFailedRow_IsNotPendingWhenTheNextRowIsSaved_WhenWeDiscard()
    {
        using var context = NewContext();
        var writer = new EfImportRowWriter([context]);

        // Dòng 5: thêm rồi phát hiện sai nghiệp vụ -> bộ chạy huỷ.
        context.Rows.Add(new ProbeRow { Name = "dòng 5 (lỗi)" });
        writer.DiscardTrackedChanges();

        // Dòng 6: đúng.
        context.Rows.Add(new ProbeRow { Name = "dòng 6" });

        context.ChangeTracker.Entries<ProbeRow>().Where(e => e.State == EntityState.Added).Select(e => e.Entity.Name)
            .ShouldBe(["dòng 6"]);
    }

    [Fact]
    public void TheTrap_WithoutDiscarding_TheFailedRowsEntityRidesAlongWithTheNextRow()
    {
        // Chứng minh bẫy CÓ THẬT (nếu test này đổi kết quả thì test phía trên không còn ý nghĩa): không huỷ thì
        // cả hai entity cùng ở trạng thái chờ thêm khi lần lưu kế tiếp chạy.
        using var context = NewContext();

        context.Rows.Add(new ProbeRow { Name = "dòng 5 (lỗi)" });
        context.Rows.Add(new ProbeRow { Name = "dòng 6" });

        context.ChangeTracker.Entries<ProbeRow>().Count(e => e.State == EntityState.Added).ShouldBe(2);
    }
}
