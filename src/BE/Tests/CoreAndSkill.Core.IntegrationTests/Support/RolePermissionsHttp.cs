using System.Net.Http.Json;
using System.Text.Json;
using CoreAndSkill.Core.Web.Http;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;

namespace CoreAndSkill.Core.IntegrationTests.Support;

// Phần dùng chung của các test PostgreSQL thật cho GET, PUT /api/v1/core/roles/{id}/permissions — docs/contracts/permissions.md §4, §6.
// Một chỗ cho hình dạng dây (screens → actions, entries { permissionId, granted }) và cho cách dựng client có phiếu thử + token
// chống giả mạo, để mỗi test không chép lại.
internal static class RolePermissionsHttp
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public sealed record ActionRow(Guid PermissionId, string Code, string Action, string NameKey, bool IsStandard, bool Granted);

    public sealed record ScreenRow(string ResourceKey, string NameKey, string? ModuleKey, int DisplayOrder, IReadOnlyList<ActionRow> Actions);

    public sealed record Snapshot(Guid RoleId, string Version, IReadOnlyList<ScreenRow> Screens)
    {
        public IEnumerable<ActionRow> Actions => Screens.SelectMany(s => s.Actions);

        public ActionRow ByCode(string code) => Actions.Single(a => a.Code == code);
    }

    public static string Url(Guid roleId) => $"/api/v1/core/roles/{roleId}/permissions";

    // Phiếu thử + lưu khoá bảo vệ dữ liệu tạm: cùng cấu hình mà các test RequiresDocker khác của Core dùng cho host thật.
    public static void ConfigureTestAuthentication(IServiceCollection services)
    {
        services.AddAuthentication(options =>
            {
                options.DefaultScheme = InMemoryCoreHost.TestScheme;
                options.DefaultAuthenticateScheme = InMemoryCoreHost.TestScheme;
                options.DefaultChallengeScheme = InMemoryCoreHost.TestScheme;
            })
            .AddScheme<AuthenticationSchemeOptions, InMemoryCoreHost.TestAuthHandler>(InMemoryCoreHost.TestScheme, _ => { });
        services.AddDataProtection().UseEphemeralDataProtectionProvider();
    }

    public static HttpClient CreateClient(B4DockerHost host, TestTenant tenant)
    {
        var client = host.Factory.CreateHttpsClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });
        client.DefaultRequestHeaders.Add("X-Test-User", tenant.AdminUserId.ToString());
        client.DefaultRequestHeaders.Add("X-Test-UserName", tenant.AdminUserName);
        client.DefaultRequestHeaders.Add("X-Test-Tenant", tenant.Id.ToString());

        var token = client.GetFromJsonAsync<JsonElement>("/api/v1/core/antiforgery/token", Json).GetAwaiter().GetResult()
            .GetProperty("data").GetProperty("token").GetString()!;
        client.DefaultRequestHeaders.Add("X-XSRF-TOKEN", token);
        return client;
    }

    public static async Task<Snapshot> GetAsync(HttpClient client, Guid roleId)
    {
        var response = await client.GetAsync(Url(roleId));
        response.StatusCode.ShouldBe(System.Net.HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        var data = (await ReadEnvelope(response)).Data;

        var screens = data.GetProperty("screens").EnumerateArray()
            .Select(screen => new ScreenRow(
                screen.GetProperty("resourceKey").GetString()!,
                screen.GetProperty("nameKey").GetString()!,
                screen.GetProperty("moduleKey").ValueKind == JsonValueKind.Null ? null : screen.GetProperty("moduleKey").GetString(),
                screen.GetProperty("displayOrder").GetInt32(),
                screen.GetProperty("actions").EnumerateArray()
                    .Select(a => new ActionRow(
                        a.GetProperty("permissionId").GetGuid(),
                        a.GetProperty("code").GetString()!,
                        a.GetProperty("action").GetString()!,
                        a.GetProperty("nameKey").GetString()!,
                        a.GetProperty("isStandard").GetBoolean(),
                        a.GetProperty("granted").GetBoolean()))
                    .ToList()))
            .ToList();

        return new Snapshot(data.GetProperty("roleId").GetGuid(), data.GetProperty("version").GetString()!, screens);
    }

    // Phủ ĐỦ mọi khoá cấp được của snapshot; `granted` quyết từng ô. version mặc định là token của snapshot.
    public static object Payload(Snapshot snapshot, Func<ActionRow, bool> granted, string? version = null) => new
    {
        version = version ?? snapshot.Version,
        entries = snapshot.Actions.Select(a => new { permissionId = a.PermissionId, granted = granted(a) }).ToArray(),
    };

    public static Task<HttpResponseMessage> PutAsync(HttpClient client, Guid roleId, object payload)
        => client.PutAsJsonAsync(Url(roleId), payload);

    public static async Task<ApiEnvelope<JsonElement>> ReadEnvelope(HttpResponseMessage response)
        => JsonSerializer.Deserialize<ApiEnvelope<JsonElement>>(await response.Content.ReadAsStringAsync(), Json)!;
}
