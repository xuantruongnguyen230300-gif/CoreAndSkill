using System.Security.Cryptography;
using System.Text;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Domain.ListViews;
using CoreAndSkill.Core.Domain.Tenants;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.ListViews;

// docs/database/schema-core.md §9.9, ADR-0134 — mặt KHÔNG cần Docker của bảng core.user_list_view: mô hình EF thật, bộ dịch
// lỗi trùng, và tệp script 0010. ĐIỂM MÙ: không chứng minh script chạy được trên PostgreSQL, hay chỉ mục thật chặn bản trùng —
// UserListViewDatabaseTests (RequiresDocker).
public sealed class UserListViewModelTests
{
    internal const string ScriptName = "0010__core__add-user-list-view.sql";

    private static IEntityType Entity(CoreDbContext db)
        => db.Model.FindEntityType(typeof(UserListView)).ShouldNotBeNull();

    [Fact]
    public void TheEntity_IsMappedToCoreUserListView_WithTheColumnsOfSchemaCore_9_9()
    {
        using var db = OfflineCoreDbContext.Create(Guid.NewGuid());
        var entity = Entity(db);

        db.UserListViews.ShouldNotBeNull();
        entity.GetTableName().ShouldBe("user_list_view");
        entity.GetSchema().ShouldBe("core");
        entity.FindPrimaryKey()!.GetName().ShouldBe("pk_user_list_view");

        var table = StoreObjectIdentifier.Table("user_list_view", "core");
        string Column(string property) => entity.FindProperty(property)!.GetColumnName(table)!;
        Column(nameof(UserListView.TenantId)).ShouldBe("tenant_id");
        Column(nameof(UserListView.UserId)).ShouldBe("user_id");
        Column(nameof(UserListView.ListKey)).ShouldBe("list_key");
        Column(nameof(UserListView.Document)).ShouldBe("document");

        entity.FindProperty(nameof(UserListView.Document))!.GetColumnType().ShouldBe("jsonb");
        entity.FindProperty(nameof(UserListView.Document))!.IsNullable.ShouldBeFalse();
        entity.FindProperty(nameof(UserListView.ListKey))!.GetMaxLength().ShouldBe(100);
        entity.FindProperty(nameof(UserListView.ListKey))!.IsNullable.ShouldBeFalse();
        entity.FindProperty(nameof(UserListView.UserId))!.IsNullable.ShouldBeFalse();
        entity.FindProperty(nameof(UserListView.TenantId))!.IsNullable.ShouldBeFalse();
    }

    [Fact]
    public void TheUniqueIndex_IsTenantUserListKey_FilteredBySoftDelete_AndItsNameIsTheOneTheViolationTranslatorKnows()
    {
        using var db = OfflineCoreDbContext.Create(null);
        var entity = Entity(db);

        var index = entity.GetIndexes().SingleOrDefault(i => i.GetDatabaseName() == UniqueViolations.UserListViewKey).ShouldNotBeNull();

        index.IsUnique.ShouldBeTrue();
        index.Properties.Select(p => p.Name).ShouldBe([nameof(UserListView.TenantId), nameof(UserListView.UserId), nameof(UserListView.ListKey)]);
        index.GetFilter().ShouldBe("is_deleted = false");
        entity.GetIndexes().Count().ShouldBe(1, "một index phục vụ cả duy nhất lẫn phép đếm số khoá — schema-core.md §9.9");
        UniqueViolations.UserListViewKey.Length.ShouldBeLessThanOrEqualTo(63, "PostgreSQL cắt tên index dài hơn 63 byte một cách âm thầm");
    }

    [Fact]
    public void TheOnlyForeignKey_IsTheTenant_AndUserIdIsABareId()
    {
        using var db = OfflineCoreDbContext.Create(null);

        var tenant = Entity(db).GetForeignKeys().ShouldHaveSingleItem();

        tenant.PrincipalEntityType.ClrType.ShouldBe(typeof(Tenant));
        tenant.Properties.Select(p => p.Name).ShouldBe([nameof(UserListView.TenantId)]);
        tenant.DeleteBehavior.ShouldBe(DeleteBehavior.Restrict);
        tenant.GetConstraintName().ShouldBe("fk_user_list_view_tenant_id");
    }

    [Fact]
    public void TheEntity_CarriesTheSoftDeleteAndTenantFilters_AndNoConcurrencyToken()
    {
        using var db = OfflineCoreDbContext.Create(null);
        var entity = Entity(db);

        entity.GetDeclaredQueryFilters().Select(f => f.Key).ShouldBe(
            [CoreQueryFilters.SoftDeleteKey, CoreQueryFilters.TenantKey], ignoreOrder: true);
        entity.GetProperties().Where(p => p.IsConcurrencyToken).ShouldBeEmpty("ADR-0134 quyết định 4: người ghi sau thắng, không token");
        typeof(BaseEntity).IsAssignableFrom(typeof(UserListView)).ShouldBeTrue();
        typeof(ITenantScoped).IsAssignableFrom(typeof(UserListView)).ShouldBeTrue();
    }

    [Fact]
    public void IsDeleted_DefaultsToFalse_SoAHandWrittenInsertMayOmitIt()
    {
        using var db = OfflineCoreDbContext.Create(null);

        Entity(db).FindProperty(nameof(BaseEntity.IsDeleted))!.GetDefaultValue().ShouldBe(false);
    }

    // Nhận ra đúng MỘT ràng buộc bằng tên — cùng khuôn TenantCodeUniqueViolationTests.
    [Theory]
    [InlineData(PostgresErrorCodes.UniqueViolation, UniqueViolations.UserListViewKey, true)]
    [InlineData(PostgresErrorCodes.UniqueViolation, "pk_user_list_view", false)]
    [InlineData(PostgresErrorCodes.UniqueViolation, "UX_USER_LIST_VIEW_TENANT_USER_LIST_KEY_ACTIVE", false)]
    [InlineData(PostgresErrorCodes.CheckViolation, UniqueViolations.UserListViewKey, false)]
    public void UniqueViolations_IsOn_RecognisesOnlyTheListViewIndex(string sqlState, string constraint, bool expected)
    {
        var exception = new DbUpdateException(
            "save", new PostgresException("duplicate key", "ERROR", "ERROR", sqlState, constraintName: constraint));

        UniqueViolations.IsOn(exception, UniqueViolations.UserListViewKey).ShouldBe(expected);
    }

    [Fact]
    public void UniqueViolations_IsOn_IsFalse_ForAnExceptionThatIsNotFromPostgreSql()
        => UniqueViolations.IsOn(new DbUpdateException("save", new InvalidOperationException("x")), UniqueViolations.UserListViewKey)
            .ShouldBeFalse();

    // Khuôn script (runbook §3.1, §3.2): BOM, CRLF, khối tự chặn ngay sau START TRANSACTION, đúng một khối ghi lịch sử mang
    // tên tệp, và checksum khớp phần nội dung TRƯỚC khối đó, cắt theo byte.
    [Fact]
    public async Task TheScript_HasTheGuardOneHistoryBlockNamingItself_AndAChecksumThatMatchesItsContent()
    {
        var path = Path.Combine(PostgresFixture.LocateScriptsDirectory(), ScriptName);
        File.Exists(path).ShouldBeTrue($"thiếu {path}");
        var bytes = await File.ReadAllBytesAsync(path);
        var text = Encoding.UTF8.GetString(bytes);

        bytes.Take(3).ToArray().ShouldBe([(byte)0xEF, (byte)0xBB, (byte)0xBF], "script mang BOM UTF-8");
        text.Replace("\r\n", "").ShouldNotContain("\n", Case.Sensitive, "script xuống dòng CRLF");
        text.ShouldContain("START TRANSACTION;");
        text.IndexOf("DO $guard$", StringComparison.Ordinal).ShouldBeGreaterThan(text.IndexOf("START TRANSACTION;", StringComparison.Ordinal));
        text.ShouldContain("CREATE TABLE core.user_list_view");
        text.ShouldContain("ux_user_list_view_tenant_user_list_key_active");
        text.Split("INSERT INTO core.schema_script_history").Length.ShouldBe(2, "đúng một khối ghi lịch sử");
        text.ShouldContain($"VALUES ('{ScriptName}',");
        text.TrimEnd().ShouldEndWith("COMMIT;");

        var offset = bytes.AsSpan().IndexOf(Encoding.UTF8.GetBytes("-- Ghi nhận đã áp"));
        offset.ShouldBeGreaterThan(0);
        var expected = Convert.ToHexStringLower(SHA256.HashData(bytes.AsSpan(0, offset)));
        text.ShouldContain($"'{expected}',", Case.Sensitive, "checksum_sha256 phải khớp nội dung trước khối ghi lịch sử (runbook §3.2)");
    }
}
