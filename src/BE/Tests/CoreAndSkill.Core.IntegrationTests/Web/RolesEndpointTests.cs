using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.IntegrationTests.Support;
using CoreAndSkill.Core.Web.Http;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Web;

// Hợp đồng trên dây của token đồng thời cho vai trò — docs/contracts/roles.md §1, §3, §5; khuôn
// docs/wiki-core/be/06-concurrency-control.md §6.3. Pipeline HTTP thật (binding, validator, handler, envelope, ánh xạ
// ErrorType → HTTP); hai seam vai trò thay bằng bản trong bộ nhớ (InMemoryRoles).
//
// Thứ nó chứng minh: `version` có mặt ở GET danh sách và chi tiết; PUT đọc `version` từ body và đưa nó xuống tầng ghi;
// xung đột ra 409 CORE.CONCURRENCY.CONFLICT; ghi thành công trả bản ghi mang version mới.
// Thứ nó KHÔNG chứng minh: phép so thật — RoleRenameConcurrencyTests (RoleStore thật) và RoleRenameDatabaseTests.
public sealed class RolesEndpointTests(RolesHostFixture fixture) : IClassFixture<RolesHostFixture>
{
    private const string Url = "/api/v1/core/roles";
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private readonly InMemoryCoreHost _host = fixture.Reset();
    private readonly InMemoryRoles _roles = fixture.Roles;

    private HttpClient RoleAdmin()
    {
        var user = Guid.NewGuid();
        _host.Permissions.Grant(user, CorePermissions.RoleRead);
        _host.Permissions.Grant(user, CorePermissions.RoleCreate);
        _host.Permissions.Grant(user, CorePermissions.RoleUpdate);
        _host.Permissions.Grant(user, CorePermissions.RoleDelete);
        return _host.CreateClient(user);
    }

    [Fact]
    public async Task ListAndDetail_CarryVersion()
    {
        var (id, stamp) = _roles.Add("Kế toán");
        using var client = RoleAdmin();

        var list = (await ReadEnvelope(await client.GetAsync(Url))).Data;
        var item = list.GetProperty("items").EnumerateArray().Single();
        item.GetProperty("version").GetString().ShouldBe(stamp);

        var detail = (await ReadEnvelope(await client.GetAsync($"{Url}/{id}"))).Data;
        detail.GetProperty("version").GetString().ShouldBe(stamp);
    }

    // docs/contracts/roles.md §2: thân 201 là { "id": "…" }, không phải chuỗi GUID trần.
    [Fact]
    public async Task Post_Returns201_WithIdObjectInData()
    {
        using var client = RoleAdmin();

        var response = await client.PostAsJsonAsync(Url, new { name = "Kế toán" });

        response.StatusCode.ShouldBe(HttpStatusCode.Created, await response.Content.ReadAsStringAsync());
        var data = (await ReadEnvelope(response)).Data;
        data.ValueKind.ShouldBe(JsonValueKind.Object);
        Guid.TryParse(data.GetProperty("id").GetString(), out var id).ShouldBeTrue();
        response.Headers.Location!.ToString().ShouldEndWith($"/{id}");
    }

    [Fact]
    public async Task Put_StaleVersion_Returns409_ConcurrencyConflict_AndNameUnchanged()
    {
        var (id, _) = _roles.Add("Kế toán");
        using var client = RoleAdmin();

        var response = await client.PutAsJsonAsync($"{Url}/{id}", new { name = "Kế toán trưởng", version = "stamp-cu" });

        response.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        (await ReadEnvelope(response)).Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        _roles.NameOf(id).ShouldBe("Kế toán");
    }

    // Thiếu `version` là 409, KHÔNG phải 400 — §6.3 luật 3: "Lệch hoặc thiếu ⇒ 409", `null` không bao giờ khớp.
    [Fact]
    public async Task Put_MissingVersion_Returns409_ConcurrencyConflict_AndNameUnchanged()
    {
        var (id, _) = _roles.Add("Kế toán");
        using var client = RoleAdmin();

        var response = await client.PutAsJsonAsync($"{Url}/{id}", new { name = "Kế toán trưởng" });

        response.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        (await ReadEnvelope(response)).Error!.Code.ShouldBe(CommonErrors.ConcurrencyConflict.Code);
        _roles.NameOf(id).ShouldBe("Kế toán");
    }

    [Fact]
    public async Task Put_CurrentVersion_Returns200_WithRenamedRoleAndNewVersion()
    {
        var (id, stamp) = _roles.Add("Kế toán");
        using var client = RoleAdmin();

        var response = await client.PutAsJsonAsync($"{Url}/{id}", new { name = "Kế toán trưởng", version = stamp });

        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var data = (await ReadEnvelope(response)).Data;
        data.GetProperty("id").GetGuid().ShouldBe(id);
        data.GetProperty("name").GetString().ShouldBe("Kế toán trưởng");
        var newVersion = data.GetProperty("version").GetString();
        newVersion.ShouldNotBeNullOrEmpty();
        newVersion.ShouldNotBe(stamp);

        // Version cũ đã hết hiệu lực (§6.3 luật 4) — gửi lại nó là 409.
        var again = await client.PutAsJsonAsync($"{Url}/{id}", new { name = "Kế toán tổng hợp", version = stamp });
        again.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        _roles.NameOf(id).ShouldBe("Kế toán trưởng");
    }

    // Tên rỗng vẫn là lỗi validation — chặn trước tầng ghi, như trước khi có version.
    [Fact]
    public async Task Put_EmptyName_Returns400_ValidationFailed()
    {
        var (id, stamp) = _roles.Add("Kế toán");
        using var client = RoleAdmin();

        var response = await client.PutAsJsonAsync($"{Url}/{id}", new { name = "", version = stamp });
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        error.Code.ShouldBe("CORE.VALIDATION.FAILED");
        error.FieldErrors!.Keys.ShouldContain("Name");
    }

    // roles.md §1, §5: `description` có mặt ở danh sách và chi tiết, kể cả khi null.
    [Fact]
    public async Task ListAndDetail_CarryDescription()
    {
        var (id, _) = _roles.Add("Kế toán", "Duyệt chứng từ");
        using var client = RoleAdmin();

        var list = (await ReadEnvelope(await client.GetAsync(Url))).Data;
        list.GetProperty("items").EnumerateArray().Single().GetProperty("description").GetString().ShouldBe("Duyệt chứng từ");

        var detail = (await ReadEnvelope(await client.GetAsync($"{Url}/{id}"))).Data;
        detail.GetProperty("description").GetString().ShouldBe("Duyệt chứng từ");
    }

    // roles.md §2: POST nhận `description`; vai trò tạo ra mang đúng mô tả.
    [Fact]
    public async Task Post_WithDescription_StoresIt()
    {
        using var client = RoleAdmin();

        var response = await client.PostAsJsonAsync(Url, new { name = "Kế toán", description = "Duyệt chứng từ" });

        response.StatusCode.ShouldBe(HttpStatusCode.Created, await response.Content.ReadAsStringAsync());
        var id = (await ReadEnvelope(response)).Data.GetProperty("id").GetGuid();
        _roles.DescriptionOf(id).ShouldBe("Duyệt chứng từ");
    }

    // roles.md §3: PUT đổi cả tên lẫn mô tả, trả bản ghi mang mô tả mới.
    [Fact]
    public async Task Put_ChangesDescription_AndReturnsIt()
    {
        var (id, stamp) = _roles.Add("Kế toán", "Cũ");
        using var client = RoleAdmin();

        var response = await client.PutAsJsonAsync($"{Url}/{id}", new { name = "Kế toán", description = "Mới", version = stamp });

        response.StatusCode.ShouldBe(HttpStatusCode.OK, await response.Content.ReadAsStringAsync());
        (await ReadEnvelope(response)).Data.GetProperty("description").GetString().ShouldBe("Mới");
    }

    // roles.md §2, §3: mô tả tối đa 500 ký tự — chặn ở validator, trước tầng ghi, khoá "Description".
    [Fact]
    public async Task Post_DescriptionOver500_Returns400_OnDescription()
    {
        using var client = RoleAdmin();

        var response = await client.PostAsJsonAsync(Url, new { name = "Kế toán", description = new string('a', 501) });
        var error = (await ReadEnvelope(response)).Error!;

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
        error.Code.ShouldBe("CORE.VALIDATION.FAILED");
        error.FieldErrors!.Keys.ShouldContain("Description");
    }

    // Thiếu khoá riêng của thao tác: core.role.update một mình không tạo được vai trò (core.role.create), và ngược lại.
    [Fact]
    public async Task Post_WithOnlyRoleUpdate_Returns403()
    {
        var user = Guid.NewGuid();
        _host.Permissions.Grant(user, CorePermissions.RoleRead);
        _host.Permissions.Grant(user, CorePermissions.RoleUpdate);
        using var client = _host.CreateClient(user);

        var response = await client.PostAsJsonAsync(Url, new { name = "Kế toán" });

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
    }

    private static async Task<ApiEnvelope<JsonElement>> ReadEnvelope(HttpResponseMessage response)
        => JsonSerializer.Deserialize<ApiEnvelope<JsonElement>>(await response.Content.ReadAsStringAsync(), Json)!;
}

public sealed class RolesHostFixture : IAsyncLifetime
{
    internal InMemoryRoles Roles { get; } = new();

    internal InMemoryCoreHost Host { get; }

    public RolesHostFixture()
    {
        Host = new InMemoryCoreHost(configure: services =>
        {
            foreach (var descriptor in services
                         .Where(d => d.ServiceType == typeof(IRoleQueryService) || d.ServiceType == typeof(IRoleAdminService))
                         .ToList())
            {
                services.Remove(descriptor);
            }

            services.AddSingleton<IRoleQueryService>(Roles);
            services.AddSingleton<IRoleAdminService>(Roles);
        });
    }

    internal InMemoryCoreHost Reset()
    {
        Host.Reset();
        Roles.Rows.Clear();
        return Host;
    }

    public Task InitializeAsync() => Task.CompletedTask;

    public async Task DisposeAsync() => await Host.DisposeAsync();
}

// Vai trò trong bộ nhớ, token theo đúng luật §6.3: so nguyên chuỗi, null không khớp, ghi xong thì token đổi.
internal sealed class InMemoryRoles : IRoleQueryService, IRoleAdminService
{
    public ConcurrentDictionary<Guid, (string Name, string? Description, string Stamp)> Rows { get; } = new();

    public (Guid Id, string Stamp) Add(string name, string? description = null)
    {
        var id = Guid.NewGuid();
        var stamp = Guid.NewGuid().ToString();
        Rows[id] = (name, description, stamp);
        return (id, stamp);
    }

    public string NameOf(Guid id) => Rows[id].Name;

    public string? DescriptionOf(Guid id) => Rows[id].Description;

    private RoleSummaryDto ToDto(Guid id) => new(id, Rows[id].Name, Rows[id].Description, false, 0, null, Rows[id].Stamp);

    public Task<PagedList<RoleSummaryDto>> SearchAsync(RoleSearchCriteria criteria, CancellationToken ct)
        => Task.FromResult(new PagedList<RoleSummaryDto>
        {
            Items = [.. Rows.Keys.Select(ToDto)],
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = Rows.Count,
        });

    public Task<RoleSummaryDto?> FindByIdAsync(Guid id, CancellationToken ct)
        => Task.FromResult(Rows.ContainsKey(id) ? ToDto(id) : null);

    public Task<bool> ExistsAsync(Guid id, CancellationToken ct) => Task.FromResult(Rows.ContainsKey(id));

    public Task<IReadOnlySet<Guid>> FindExistingIdsAsync(IReadOnlyCollection<Guid> ids, CancellationToken ct)
        => Task.FromResult<IReadOnlySet<Guid>>(ids.Where(Rows.ContainsKey).ToHashSet());

    public Task<bool> NameExistsAsync(string name, Guid? excludingId, CancellationToken ct)
        => Task.FromResult(Rows.Any(r => r.Key != excludingId && string.Equals(r.Value.Name, name, StringComparison.OrdinalIgnoreCase)));

    public Task<bool> UserHoldsAnySystemRoleAsync(Guid userId, CancellationToken ct) => Task.FromResult(false);

    public Task<Result<Guid>> CreateAsync(string name, string? description, CancellationToken ct)
        => Task.FromResult(Result.Success(Add(name, description).Id));

    public Task<Result> UpdateAsync(Guid roleId, string name, string? description, string? version, CancellationToken ct)
    {
        if (!Rows.TryGetValue(roleId, out var row))
            return Task.FromResult(Result.Failure(RoleErrors.NotFound));

        if (!string.Equals(version, row.Stamp, StringComparison.Ordinal))
            return Task.FromResult(Result.Failure(CommonErrors.ConcurrencyConflict));

        Rows[roleId] = (name, description, Guid.NewGuid().ToString());
        return Task.FromResult(Result.Success());
    }

    public Task<Result> DeleteAsync(Guid roleId, CancellationToken ct)
        => Task.FromResult(Rows.TryRemove(roleId, out _) ? Result.Success() : Result.Failure(RoleErrors.NotFound));
}
