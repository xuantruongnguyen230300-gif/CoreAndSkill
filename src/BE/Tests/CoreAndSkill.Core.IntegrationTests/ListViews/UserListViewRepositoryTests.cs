using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.ListViews;
using CoreAndSkill.Core.Infrastructure.ListViews;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.ListViews;

// docs/contracts/list-views.md §2 (CONFLICT), ADR-0134 quyết định 4. Không database — OfflineCoreDbContext + UniqueViolationOnWrite ném
// PostgresException 23505 đúng hình dạng database thật khi lượt kia vừa commit bản trùng. Thứ KHÔNG chứng minh: hai lượt đồng thời
// thật trên PostgreSQL — UserListViewStoreDatabaseTests (RequiresDocker).
public sealed class UserListViewRepositoryTests
{
    private readonly Guid _tenantId = Guid.NewGuid();
    private readonly Guid _userId = Guid.NewGuid();

    [Fact]
    public async Task AddNew_UniqueViolationOnTheListViewKey_IsConflict_AndTheRowLeavesTheTracker()
    {
        var (repository, db, violation) = Build(PostgresErrorCodes.UniqueViolation, UniqueViolations.UserListViewKey);
        await using var _ = db;
        var view = UserListView.Create(_userId, "core.users", "{}").Value;

        var result = await repository.AddNewAsync(view, CancellationToken.None);

        violation.Thrown.ShouldBe(1, "chống test rỗng: lệnh ghi phải thật sự tới chỗ vỡ chỉ mục");
        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        db.ChangeTracker.Entries<UserListView>().ShouldBeEmpty("lượt commit sau đó của UnitOfWork không được ghi lại dòng hỏng");
    }

    // Ràng buộc khác, mã lỗi khác 23505, hay lỗi không phải của PostgreSQL: không phải "ghi đầu tiên đụng nhau" — vẫn là lỗi hệ thống.
    [Theory]
    [InlineData(PostgresErrorCodes.UniqueViolation, "pk_user_list_view")]
    [InlineData(PostgresErrorCodes.UniqueViolation, "UX_USER_LIST_VIEW_TENANT_USER_LIST_KEY_ACTIVE")]
    [InlineData(PostgresErrorCodes.CheckViolation, UniqueViolations.UserListViewKey)]
    [InlineData(PostgresErrorCodes.ForeignKeyViolation, UniqueViolations.UserListViewKey)]
    public async Task AddNew_AnyOtherViolation_IsNotSwallowed(string sqlState, string constraint)
    {
        var (repository, db, violation) = Build(sqlState, constraint);
        await using var _ = db;

        var thrown = await Should.ThrowAsync<DbUpdateException>(
            () => repository.AddNewAsync(UserListView.Create(_userId, "core.users", "{}").Value, CancellationToken.None));

        violation.Thrown.ShouldBe(1);
        thrown.InnerException.ShouldBeOfType<PostgresException>().ConstraintName.ShouldBe(constraint);
    }

    [Fact]
    public async Task AddNew_NonPostgresFailure_IsNotSwallowed()
    {
        var (repository, db, _) = Build(sqlState: null, constraint: null);
        await using var __ = db;

        var thrown = await Should.ThrowAsync<DbUpdateException>(
            () => repository.AddNewAsync(UserListView.Create(_userId, "core.users", "{}").Value, CancellationToken.None));

        thrown.InnerException.ShouldBeOfType<InvalidOperationException>();
    }

    private (EfUserListViewRepository Repository, CoreDbContext Db, UniqueViolationOnWrite Violation) Build(string? sqlState, string? constraint)
    {
        var violation = new UniqueViolationOnWrite("INSERT INTO core.user_list_view ", "user_list_view", sqlState, constraint);
        var db = OfflineCoreDbContext.Create(_tenantId, [.. new SqlRecorder(emptyReaders: true).Interceptors, violation]);
        return (new EfUserListViewRepository(db), db, violation);
    }
}
