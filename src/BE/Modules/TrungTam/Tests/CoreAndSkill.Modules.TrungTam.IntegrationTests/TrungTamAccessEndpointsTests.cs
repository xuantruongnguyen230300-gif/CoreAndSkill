using System.Net;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.TrungTam.IntegrationTests;

// Ranh giới truy cập của module trung-tam, gọi THẬT: không đăng nhập → 401; đăng nhập nhưng vai trò không có khoá quyền của module → 403 (không 500, không lọt
// dữ liệu); bản ghi của đơn vị KHÁC → 404 y hệt bản ghi không tồn tại (luật M7: trả 403 là xác nhận bản ghi có thật). Dữ liệu nền TrungTamWorld, một lần cho cả lớp —
// không test nào ghi được vào nó (các ca ghi đều bị từ chối).
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class TrungTamAccessEndpointsTests(TrungTamAccessFixture fixture) : IClassFixture<TrungTamAccessFixture>
{
    private TrungTamWorld W => fixture.World;

    // Mỗi dòng: method, đường dẫn (tương đối). Phủ ít nhất MỘT endpoint của mỗi controller, đọc lẫn ghi, xuất tệp.
    public static TheoryData<string, string> Endpoints => new()
    {
        { "GET", "subjects" },
        { "GET", "teachers" },
        { "GET", "classes" },
        { "GET", "students" },
        { "GET", "enrollments" },
        { "GET", "receivables" },
        { "GET", "receivables/totals" },
        { "GET", "receivables/top-debtors" },
        { "GET", "attendance/class-options" },
        { "GET", "students/export?format=csv" },
        { "POST", "subjects" },
        { "POST", "teachers" },
        { "POST", "classes" },
        { "POST", "students" },
        { "POST", "enrollments" },
        { "POST", "attendance" },
        { "POST", "receivables/monthly" },
        { "PUT", "subjects/00000000-0000-0000-0000-000000000001" },
        { "DELETE", "students/00000000-0000-0000-0000-000000000001" },
    };

    private static Task<ApiReply> SendAsync(TrungTamApi api, string method, string path)
        => method switch
        {
            "GET" => api.GetAsync(path),
            "POST" => api.PostAsync(path, new { }),
            "PUT" => api.PutAsync(path, new { }),
            "DELETE" => api.DeleteAsync(path),
            _ => throw new ArgumentOutOfRangeException(nameof(method)),
        };

    [Theory]
    [MemberData(nameof(Endpoints))]
    public async Task AnAnonymousCaller_IsRefused_With401_OnEveryKindOfEndpoint(string method, string path)
    {
        var reply = await SendAsync(fixture.Host.Anonymous(), method, path);

        reply.Status.ShouldBe(HttpStatusCode.Unauthorized, $"{method} {path} → {reply.Describe()}");
        reply.ErrorCode.ShouldBe("CORE.AUTH.NOT_AUTHENTICATED");
    }

    [Theory]
    [MemberData(nameof(Endpoints))]
    public async Task ALoggedInUser_WithoutTheModulePermission_IsRefused_With403_OnEveryKindOfEndpoint(string method, string path)
    {
        var reply = await SendAsync(fixture.LimitedApi, method, path);

        reply.Status.ShouldBe(HttpStatusCode.Forbidden, $"{method} {path} → {reply.Describe()}");
    }

    [Fact]
    public async Task ARecordOfAnotherTenant_Reads_As404_ExactlyLikeARecordThatDoesNotExist_AndIsNeverListed()
    {
        var foreign = await fixture.Host.CreateStudentInAnotherTenantAsync();

        var foreignRead = await W.Api.GetAsync($"students/{foreign}");
        var missingRead = await W.Api.GetAsync($"students/{Guid.NewGuid()}");
        var list = await W.Api.GetAsync("students?pageSize=200");

        foreignRead.Status.ShouldBe(HttpStatusCode.NotFound, foreignRead.Describe());
        foreignRead.ErrorCode.ShouldBe(missingRead.ErrorCode, "hai phản hồi phải cùng một mã — khác mã là lộ bản ghi có thật");
        list.Data.GetProperty("totalCount").GetInt32().ShouldBe(4);
        list.Data.GetProperty("items").EnumerateArray().Select(i => i.GetProperty("id").GetString()).ShouldNotContain(foreign.ToString());
    }

    [Fact]
    public async Task ARecordOfAnotherTenant_CannotBeChangedOrDeleted_Both404()
    {
        var foreign = await fixture.Host.CreateStudentInAnotherTenantAsync();

        var put = await W.Api.PutAsync($"students/{foreign}", new
        {
            fullName = "Đổi tên chéo đơn vị", birthDate = (DateOnly?)null, schoolClass = (string?)null,
            parentName = (string?)null, parentPhone = (string?)null, note = (string?)null, status = "studying", version = "1",
        });
        var delete = await W.Api.DeleteAsync($"students/{foreign}");

        put.Status.ShouldBe(HttpStatusCode.NotFound, put.Describe());
        delete.Status.ShouldBe(HttpStatusCode.NotFound, delete.Describe());
    }
}

// Một host + một lần gieo cho cả lớp truy cập; thêm host trả về để test dựng người dùng / đơn vị phụ.
public sealed class TrungTamAccessFixture : IAsyncLifetime
{
    public TrungTamAccessFixture(PostgresFixture db) => Host = new TrungTamTestHost(db);

    internal TrungTamTestHost Host { get; }

    internal TrungTamWorld World { get; private set; } = null!;

    // Người dùng thật không có khoá quyền nào của module, đăng nhập một lần cho cả lớp.
    internal TrungTamApi LimitedApi { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        World = await Host.CreateWorldAsync();
        LimitedApi = await Host.LoginWithoutModulePermissionsAsync(World);
    }

    public async Task DisposeAsync() => await Host.DisposeAsync();
}
