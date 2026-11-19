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

namespace CoreAndSkill.Core.IntegrationTests.Tenants;

// Luật S36 — danh sách đơn vị ẩn danh chỉ chứa đơn vị đang hoạt động và chỉ mang `code`, `name`, `isSystem`: không `id`, không đơn vị
// đã ngưng (docs/contracts/auth.md §12; docs/adr/0162-man-dang-nhap-chon-don-vi-tu-danh-sach-cong-khai-bo-ma-don-vi-nhung-luc-build-nho-lua-chon-tren-trinh-duyet.md
// quyết định 1). Endpoint này công khai cho MỌI người mở trang đăng nhập, nên một cột thừa trong phép chiếu là một cột lộ ra ngoài —
// vì vậy test khẳng định TẬP khoá chính xác của từng phần tử, không chỉ vài khoá cần có.
//
// Database có đơn vị nghiệp vụ đang hoạt động, đơn vị nghiệp vụ đã ngưng và đơn vị hệ thống; gọi KHÔNG danh tính, KHÔNG token chống giả mạo
// (GET ẩn danh không đòi).
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class LoginTenantListDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string Path = "/api/v1/core/auth/tenants";
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private readonly B4DockerHost _host = new(db.ConnectionString);

    public async Task InitializeAsync()
    {
        await db.ResetAsync();

        // Cố ý tạo lộn thứ tự, và đặt tên đơn vị hệ thống đứng ĐẦU theo bảng chữ cái: nếu endpoint chỉ sắp theo tên thì đơn vị hệ thống
        // lên đầu và test đỏ — "hệ thống cuối cùng" là luật riêng, không phải hệ quả của việc sắp theo tên.
        await _host.CreateTenantAsync("DV-C");
        await _host.CreateTenantAsync("DV-A");
        await _host.CreateTenantAsync("DV-B");
        await _host.CreateTenantAsync("DV-DA-NGUNG");
        await CreateSystemTenantAsync();
        await DeactivateAsync("DV-DA-NGUNG");
    }

    public async Task DisposeAsync() => await _host.DisposeAsync();

    private HttpClient Anonymous() => _host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

    private async Task CreateSystemTenantAsync()
    {
        using var scope = _host.Services.CreateScope();
        var result = await ProvisioningInTransaction.RunAsync(
            scope.ServiceProvider,
            (s, ct) => s.CreateTenantAsync(
                new CreateTenantInput(
                    Code: "HE-THONG", Name: "Aaa quản trị hệ thống", IsSystem: true, AdminUserName: "van.hanh",
                    AdminPassword: B4DockerHost.Password, AdminHasPermissionBypass: false, AdminIsSystemOperator: true,
                    AdminEmail: "van.hanh@he-thong.example.com", AdminFullName: "Vận hành hệ thống"),
                ct));
        result.IsSuccess.ShouldBeTrue(result.Error?.Code);
    }

    private async Task DeactivateAsync(string code)
        => (await db.QueryAsync("UPDATE core.tenant SET is_active = false WHERE code = @c RETURNING 1", r => r.GetInt32(0), new NpgsqlParameter("c", code)))
            .ShouldHaveSingleItem();

    private static async Task<IReadOnlyList<JsonElement>> ItemsAsync(HttpResponseMessage response)
    {
        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(Json);
        body.GetProperty("success").GetBoolean().ShouldBeTrue();
        return body.GetProperty("data").EnumerateArray().ToList();
    }

    [Fact]
    public async Task Anonymous_ListsEveryActiveTenant_IncludingTheSystemOne_AndNoInactiveOne()
    {
        using var client = Anonymous();

        var items = await ItemsAsync(await client.GetAsync(Path));

        items.Select(i => i.GetProperty("code").GetString()).ShouldBe(["DV-A", "DV-B", "DV-C", "HE-THONG"],
            "đơn vị nghiệp vụ theo tên rồi mã, đơn vị hệ thống CUỐI CÙNG; đơn vị đã ngưng vắng");
        items.Count(i => i.GetProperty("isSystem").GetBoolean()).ShouldBe(1);
        items.Single(i => i.GetProperty("isSystem").GetBoolean()).GetProperty("code").GetString().ShouldBe("HE-THONG");
    }

    // Luật S36 vế "chỉ mang": tập khoá chính xác — không id (luật M2), không cờ is_active, không cột audit.
    [Fact]
    public async Task EveryItem_CarriesExactlyCodeNameAndIsSystem()
    {
        using var client = Anonymous();

        var items = await ItemsAsync(await client.GetAsync(Path));

        items.ShouldNotBeEmpty("chống test rỗng");
        foreach (var item in items)
        {
            item.EnumerateObject().Select(p => p.Name).Order(StringComparer.Ordinal).ShouldBe(new[] { "code", "isSystem", "name" });
        }

        items[0].GetProperty("name").GetString().ShouldBe("Đơn vị DV-A");
    }

    // Đơn vị vừa ngưng biến mất ở lần gọi kế tiếp — không cache phía máy chủ, `Cache-Control: no-store` cho trình duyệt.
    [Fact]
    public async Task ATenantDeactivatedAfterwards_IsGoneOnTheNextCall_AndTheResponseIsNoStore()
    {
        using var client = Anonymous();
        using (var first = await client.GetAsync(Path))
            (await ItemsAsync(first)).Select(i => i.GetProperty("code").GetString()).ShouldContain("DV-B", "chống test rỗng");

        await DeactivateAsync("DV-B");

        using var second = await client.GetAsync(Path);
        second.Headers.CacheControl!.NoStore.ShouldBeTrue();
        (await ItemsAsync(second)).Select(i => i.GetProperty("code").GetString()).ShouldBe(["DV-A", "DV-C", "HE-THONG"]);
    }

    // Không đơn vị nào đang hoạt động (database chưa chạy lệnh cài đặt) — mảng rỗng, không lỗi.
    [Fact]
    public async Task WithNoActiveTenant_ReturnsAnEmptyArray()
    {
        (await db.QueryAsync("UPDATE core.tenant SET is_active = false WHERE is_system = false RETURNING 1", r => r.GetInt32(0))).ShouldNotBeEmpty();
        // Đơn vị hệ thống không ngưng được qua ứng dụng; ở đây gỡ nó bằng SQL để dựng ca "không còn gì".
        (await db.QueryAsync("UPDATE core.tenant SET is_active = false WHERE is_system RETURNING 1", r => r.GetInt32(0))).ShouldHaveSingleItem();
        using var client = Anonymous();

        var items = await ItemsAsync(await client.GetAsync(Path));

        items.ShouldBeEmpty();
    }
}
