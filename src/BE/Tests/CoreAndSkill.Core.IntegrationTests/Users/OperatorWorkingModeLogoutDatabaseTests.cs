using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;
using static CoreAndSkill.Core.IntegrationTests.Support.RolePermissionsHttp;

namespace CoreAndSkill.Core.IntegrationTests.Users;

// Luật S35, ca thứ tư: đăng xuất của tài khoản vận hành ĐANG LÀM VIỆC trong một đơn vị xoay stamp ở đơn vị GỐC của nó
// (docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md quyết định 2;
// docs/contracts/auth.md §4). Đường tra chính người gọi gác [HomeTenantOnly] (ADR-0159 quyết định 19): quên nó thì FindByIdAsync lọc
// theo đơn vị đang làm việc, không thấy tài khoản vận hành, stamp không xoay — nhưng cookie vẫn bị xoá, người dùng thấy mình đã đăng
// xuất còn bản sao cookie vẫn sống. Test này là cổng cho đúng lỗi đó.
//
// Danh tính đặt bằng header thử (X-Test-*) như WorkingTenantDatabaseTests: ở đây không cần cookie thật, thứ cần kiểm là dòng nào của
// database bị xoay và dòng nhật ký rơi vào đơn vị nào.
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class OperatorWorkingModeLogoutDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string OperatorUserName = "van.hanh";
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private readonly B4DockerHost _host = new(db.ConnectionString, configure: ConfigureTestAuthentication);

    private TestTenant _system = null!;
    private TestTenant _working = null!;

    public async Task InitializeAsync()
    {
        await db.ResetAsync();
        _system = await CreateSystemTenantAsync();
        _working = await _host.CreateTenantAsync("DV-LAM-VIEC");
    }

    public async Task DisposeAsync() => await _host.DisposeAsync();

    private async Task<string> StampOfAsync(Guid userId)
        => (await db.QueryAsync("SELECT security_stamp FROM core.app_user WHERE id = @id", r => r.GetString(0), new NpgsqlParameter("id", userId)))
            .ShouldHaveSingleItem();

    [Fact]
    public async Task Logout_InWorkingMode_RotatesTheOperatorsStampAtTheHomeTenant_AndWritesItsRowThere()
    {
        var operatorBefore = await StampOfAsync(_system.AdminUserId);
        var workingAdminBefore = await StampOfAsync(_working.AdminUserId);
        using var client = OperatorClient(working: _working.Id);

        using var response = await client.PostAsync("/api/v1/core/auth/logout", JsonContent.Create(new { }));

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        (await StampOfAsync(_system.AdminUserId)).ShouldNotBe(operatorBefore, "stamp của tài khoản vận hành, ở đơn vị gốc, đã xoay");
        (await StampOfAsync(_working.AdminUserId)).ShouldBe(workingAdminBefore, "người của đơn vị đang làm việc không bị đụng tới");

        var rows = await db.QueryAsync(
            "SELECT tenant_id, actor_display, actor_user_id, target_id FROM core.audit_log WHERE action_code = 'core.user.logout'",
            r => (TenantId: r.GetGuid(0), Actor: r.GetString(1), ActorUserId: r.IsDBNull(2) ? (Guid?)null : r.GetGuid(2), TargetId: r.GetString(3)));
        var row = rows.ShouldHaveSingleItem();
        row.TenantId.ShouldBe(_system.Id, "dòng nhật ký thuộc đơn vị gốc — nơi tài khoản vận hành có dòng");
        row.Actor.ShouldBe(OperatorUserName);
        row.ActorUserId.ShouldBe(_system.AdminUserId);
        row.TargetId.ShouldBe(_system.AdminUserId.ToString());
    }

    // Đối chứng: ngoài chế độ làm việc, cùng tài khoản đăng xuất như mọi người — chống test rỗng cho ca trên.
    [Fact]
    public async Task Logout_OutsideWorkingMode_RotatesTheSameStamp()
    {
        var before = await StampOfAsync(_system.AdminUserId);
        using var client = OperatorClient(working: null);

        using var response = await client.PostAsync("/api/v1/core/auth/logout", JsonContent.Create(new { }));

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        (await StampOfAsync(_system.AdminUserId)).ShouldNotBe(before);
    }

    private HttpClient OperatorClient(Guid? working)
    {
        var client = _host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });
        client.DefaultRequestHeaders.Add("X-Test-User", _system.AdminUserId.ToString());
        client.DefaultRequestHeaders.Add("X-Test-UserName", OperatorUserName);
        client.DefaultRequestHeaders.Add("X-Test-Tenant", _system.Id.ToString());
        client.DefaultRequestHeaders.Add("X-Test-Operator", bool.TrueString);
        if (working is { } w)
            client.DefaultRequestHeaders.Add("X-Test-WorkingTenant", w.ToString());

        var token = client.GetFromJsonAsync<JsonElement>("/api/v1/core/antiforgery/token", Json).GetAwaiter().GetResult()
            .GetProperty("data").GetProperty("token").GetString()!;
        client.DefaultRequestHeaders.Add("X-XSRF-TOKEN", token);
        return client;
    }

    private async Task<TestTenant> CreateSystemTenantAsync()
    {
        using var scope = _host.Services.CreateScope();
        var result = await ProvisioningInTransaction.RunAsync(
            scope.ServiceProvider,
            (s, ct) => s.CreateTenantAsync(
                new CreateTenantInput(
                    Code: "SYSTEM", Name: "Hệ thống", IsSystem: true, AdminUserName: OperatorUserName, AdminPassword: B4DockerHost.Password,
                    AdminHasPermissionBypass: false, AdminIsSystemOperator: true,
                    AdminEmail: "van.hanh@system.example.com", AdminFullName: "Vận hành hệ thống"),
                ct));
        result.IsSuccess.ShouldBeTrue(result.Error?.Code);

        return new TestTenant(result.Value.TenantId, result.Value.AdminUserId, OperatorUserName);
    }
}
