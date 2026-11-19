using System.Data;
using System.Security.Claims;
using CoreAndSkill.Core.Application.Auth;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Infrastructure.Audit;
using CoreAndSkill.Core.Infrastructure.Identity;
using CoreAndSkill.Core.Infrastructure.Permissions;
using CoreAndSkill.Core.IntegrationTests.Support;
using CoreAndSkill.Core.Web.Identity;
using Microsoft.AspNetCore.Http;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Tenants;

// Chế độ làm việc trong một đơn vị của tài khoản vận hành — ADR-0159 quyết định 19, 20; docs/contracts/tenants.md §7; luật M2, M9, M18.
// Không database: claim, HttpContext, bộ kiểm quyền với kịch bản đọc, nhà máy phiên.
//
// Điểm quyết định ở M18: claim "đơn vị đang làm việc" CHỈ có nghĩa khi phiên cũng mang cờ vận hành. Một claim lọt sang phiên thường mà
// được đọc là rò dữ liệu giữa hai đơn vị — không lỗi, không ngoại lệ, truy vấn chỉ trả dữ liệu của đơn vị khác. Mỗi ca "phiên thường" ở
// đây có một ca đối chứng "phiên vận hành" khác đúng một chỗ, để "xanh" không lẫn với "không đọc gì".
public sealed class WorkingTenantSessionTests
{
    private static readonly Guid Home = Guid.Parse("00000000-0000-7000-8000-00000000000a");
    private static readonly Guid Working = Guid.Parse("00000000-0000-7000-8000-00000000000b");

    private static ClaimsPrincipal Principal(string? isOperator, Guid? tenant = null, string? working = null, bool withIdentity = true)
    {
        var claims = new List<Claim> { new(CoreClaimTypes.TenantId, (tenant ?? Home).ToString()) };
        if (isOperator is not null)
            claims.Add(new Claim(CoreClaimTypes.IsSystemOperator, isOperator));
        if (working is not null)
            claims.Add(new Claim(CoreClaimTypes.WorkingTenantId, working));

        return new ClaimsPrincipal(withIdentity ? new ClaimsIdentity(claims, "Test") : new ClaimsIdentity(claims));
    }

    private static HttpContextTenantContext TenantContext(ClaimsPrincipal user, bool homeOnlyEndpoint = false, IExecutionContextScope? scope = null)
    {
        var httpContext = new DefaultHttpContext { User = user };
        var metadata = homeOnlyEndpoint
            ? new EndpointMetadataCollection(new HomeTenantOnlyAttribute())
            : EndpointMetadataCollection.Empty;
        httpContext.SetEndpoint(new Endpoint(_ => Task.CompletedTask, metadata, "test"));

        var accessor = Substitute.For<IHttpContextAccessor>();
        accessor.HttpContext.Returns(httpContext);

        return new HttpContextTenantContext(accessor, scope ?? Substitute.For<IExecutionContextScope>());
    }

    // ===== Luật M18 — một chỗ đọc claim =====

    [Fact]
    public void Operator_WithTheWorkingClaim_ResolvesTheWorkingTenant()
        => TenantContext(Principal(bool.TrueString, working: Working.ToString())).TenantId.ShouldBe(Working);

    // Đối chứng: cùng claim, phiên KHÔNG mang cờ vận hành — vẫn lọc đơn vị gốc.
    [Fact]
    public void NonOperator_WithTheWorkingClaim_StaysOnTheHomeTenant()
    {
        TenantContext(Principal(isOperator: null, working: Working.ToString())).TenantId.ShouldBe(Home);
        TenantContext(Principal(bool.FalseString, working: Working.ToString())).TenantId.ShouldBe(Home);
    }

    [Fact]
    public void Operator_WithoutTheWorkingClaim_StaysOnTheHomeTenant()
        => TenantContext(Principal(bool.TrueString)).TenantId.ShouldBe(Home);

    [Theory]
    [InlineData("khong-phai-guid")]
    [InlineData("")]
    [InlineData("00000000-0000-7000-8000-00000000000a")] // trùng đơn vị gốc — không phải chế độ làm việc
    public void Operator_WithAnUnusableWorkingClaim_StaysOnTheHomeTenant(string claim)
        => TenantContext(Principal(bool.TrueString, working: claim)).TenantId.ShouldBe(Home);

    // Endpoint đường tra CHÍNH người gọi và khu Đơn vị luôn nhận đơn vị gốc — tài khoản vận hành không có dòng ở đơn vị đang làm việc.
    [Fact]
    public void Operator_OnAHomeTenantOnlyEndpoint_ResolvesTheHomeTenant()
    {
        var user = Principal(bool.TrueString, working: Working.ToString());

        TenantContext(user, homeOnlyEndpoint: true).TenantId.ShouldBe(Home);
        TenantContext(user, homeOnlyEndpoint: false).TenantId.ShouldBe(Working);
    }

    // Phạm vi ngữ cảnh thực thi (bước kiểm phiên, job nền) vẫn thắng claim.
    [Fact]
    public void AnOpenExecutionScope_WinsOverTheWorkingClaim()
    {
        var other = Guid.NewGuid();
        var scope = Substitute.For<IExecutionContextScope>();
        scope.Current.Returns(new ExecutionContextSnapshot(null, null, other));

        TenantContext(Principal(bool.TrueString, working: Working.ToString()), scope: scope).TenantId.ShouldBe(other);
    }

    [Fact]
    public void NoHttpContext_NoTenant()
    {
        var accessor = Substitute.For<IHttpContextAccessor>();
        accessor.HttpContext.Returns((HttpContext?)null);

        new HttpContextTenantContext(accessor, Substitute.For<IExecutionContextScope>()).TenantId.ShouldBeNull();
    }

    // ===== IOperatorWorkSession — cùng một nguồn =====

    [Fact]
    public void WorkSession_IsNull_ForEverySessionButAnOperatorWithTheClaim()
    {
        OperatorWorkClaims.Read(Principal(bool.TrueString, working: Working.ToString()))
            .ShouldBe(new OperatorWorkSession(Home, Working));

        OperatorWorkClaims.Read(Principal(isOperator: null, working: Working.ToString())).ShouldBeNull();
        OperatorWorkClaims.Read(Principal(bool.FalseString, working: Working.ToString())).ShouldBeNull();
        OperatorWorkClaims.Read(Principal(bool.TrueString)).ShouldBeNull();
        OperatorWorkClaims.Read(null).ShouldBeNull();
    }

    // ===== Nhà máy phiên: cấp lại cookie =====

    [Fact]
    public void WithWorkingTenant_AddsOrReplacesTheClaim_AndKeepsEveryOtherClaim_IncludingIssuedAt()
    {
        var issuedAt = "2026-11-18T01:02:03.0000000+00:00";
        var original = new ClaimsPrincipal(new ClaimsIdentity(
        [
            new Claim(CoreClaimTypes.UserId, Guid.NewGuid().ToString()),
            new Claim(CoreClaimTypes.TenantId, Home.ToString()),
            new Claim(CoreClaimTypes.IsSystemOperator, bool.TrueString),
            new Claim(CoreClaimTypes.SecurityStamp, "stamp"),
            new Claim(CoreClaimTypes.IssuedAt, issuedAt),
        ], "Test"));
        var factory = new SessionPrincipalFactory();

        var entered = factory.WithWorkingTenant(original, Working);
        var switched = factory.WithWorkingTenant(entered, Guid.Parse("00000000-0000-7000-8000-00000000000c"));
        var left = factory.WithWorkingTenant(switched, null);

        entered.FindAll(CoreClaimTypes.WorkingTenantId).Select(c => c.Value).ShouldBe([Working.ToString()]);
        switched.FindAll(CoreClaimTypes.WorkingTenantId).Select(c => c.Value).ShouldBe(["00000000-0000-7000-8000-00000000000c"]);
        left.FindFirst(CoreClaimTypes.WorkingTenantId).ShouldBeNull();

        foreach (var principal in new[] { entered, switched, left })
        {
            principal.FindFirst(CoreClaimTypes.IssuedAt)!.Value.ShouldBe(issuedAt, "trần tuyệt đối của phiên không reset");
            principal.FindFirst(CoreClaimTypes.TenantId)!.Value.ShouldBe(Home.ToString(), "claim đơn vị gốc giữ nguyên");
            principal.FindFirst(CoreClaimTypes.SecurityStamp)!.Value.ShouldBe("stamp");
            principal.Identity!.IsAuthenticated.ShouldBeTrue();
        }

        original.FindFirst(CoreClaimTypes.WorkingTenantId).ShouldBeNull("principal gốc không bị sửa");
    }

    // ===== PermissionChecker: tài khoản vận hành đang làm việc có toàn danh mục =====

    private static DataTable Codes(params string[] codes)
    {
        var table = new DataTable();
        table.Columns.Add("code", typeof(string));
        foreach (var code in codes)
            table.Rows.Add(code);
        return table;
    }

    private static DataTable Flags(bool bypass, bool isOperator)
    {
        var table = new DataTable();
        table.Columns.Add("bypass", typeof(bool));
        table.Columns.Add("operator", typeof(bool));
        table.Rows.Add(bypass, isOperator);
        return table;
    }

    private static DataTable RoleIds()
    {
        var table = new DataTable();
        table.Columns.Add("role_id", typeof(Guid));
        return table;
    }

    [Fact]
    public async Task PermissionChecker_WorkingOperator_HasTheWholeCatalog_IncludingThePrivilegedKey_WithoutReadingTheAccountRow()
    {
        var operatorId = Guid.NewGuid();
        var workSession = Substitute.For<IOperatorWorkSession>();
        workSession.Current.Returns(new OperatorWorkSession(Home, Working));
        var currentUser = Substitute.For<ICurrentUser>();
        currentUser.UserId.Returns(operatorId);

        // Một câu đọc duy nhất — toàn danh mục. Không câu nào đọc dòng tài khoản (tài khoản vận hành không có dòng ở đơn vị đang làm việc);
        // một câu nữa ngoài kịch bản làm test đỏ.
        var scripted = new ScriptedReader(Codes(CorePermissions.UserRead, CorePermissions.RoleGrant, CorePermissions.TenantManage));
        await using var db = OfflineCoreDbContext.Create(Working, [.. new SqlRecorder().Interceptors, scripted]);

        var effective = await new PermissionChecker(db, workSession, currentUser).GetEffectivePermissionsAsync(operatorId, CancellationToken.None);

        effective.ShouldBe([CorePermissions.UserRead, CorePermissions.RoleGrant, CorePermissions.TenantManage], ignoreOrder: true);
    }

    // Chỉ CHÍNH người đang gọi: khi luật 5, 6 hỏi tập quyền của ĐÍCH thì đích tính theo dữ liệu — ở đây một tài khoản không cờ, không vai trò.
    [Fact]
    public async Task PermissionChecker_WorkingOperator_AsksAboutSomeoneElse_FallsBackToData()
    {
        var workSession = Substitute.For<IOperatorWorkSession>();
        workSession.Current.Returns(new OperatorWorkSession(Home, Working));
        var currentUser = Substitute.For<ICurrentUser>();
        currentUser.UserId.Returns(Guid.NewGuid());

        var scripted = new ScriptedReader(Flags(bypass: false, isOperator: false), RoleIds());
        await using var db = OfflineCoreDbContext.Create(Working, [.. new SqlRecorder().Interceptors, scripted]);

        var effective = await new PermissionChecker(db, workSession, currentUser).GetEffectivePermissionsAsync(Guid.NewGuid(), CancellationToken.None);

        effective.ShouldBeEmpty();
    }

    // Đối chứng: không ở chế độ làm việc — tài khoản vận hành vẫn chỉ có khoá đặc quyền.
    [Fact]
    public async Task PermissionChecker_OperatorOutsideWorkingMode_HasOnlyThePrivilegedKey()
    {
        var operatorId = Guid.NewGuid();
        var workSession = Substitute.For<IOperatorWorkSession>();
        workSession.Current.Returns((OperatorWorkSession?)null);
        var currentUser = Substitute.For<ICurrentUser>();
        currentUser.UserId.Returns(operatorId);

        var scripted = new ScriptedReader(Flags(bypass: false, isOperator: true));
        await using var db = OfflineCoreDbContext.Create(Home, [.. new SqlRecorder().Interceptors, scripted]);

        var effective = await new PermissionChecker(db, workSession, currentUser).GetEffectivePermissionsAsync(operatorId, CancellationToken.None);

        effective.ShouldBe([CorePermissions.TenantManage]);
    }

    // ===== CrossTenantActorScope: nhật ký ở đơn vị đang làm việc mang đơn vị gốc của người thực hiện (M14) =====

    [Fact]
    public void CrossTenantActorScope_InWorkingMode_ReportsTheHomeTenant_AnExplicitScopeWins_AndNoSessionMeansNone()
    {
        var workSession = Substitute.For<IOperatorWorkSession>();
        workSession.Current.Returns(new OperatorWorkSession(Home, Working));

        var scope = new CrossTenantActorScope(workSession);
        scope.ActorTenantId.ShouldBe(Home);

        var explicitTenant = Guid.NewGuid();
        using (scope.Begin(explicitTenant))
            scope.ActorTenantId.ShouldBe(explicitTenant);

        scope.ActorTenantId.ShouldBe(Home, "Dispose khôi phục — về lại đơn vị gốc của phiên");

        new CrossTenantActorScope().ActorTenantId.ShouldBeNull();

        workSession.Current.Returns((OperatorWorkSession?)null);
        scope.ActorTenantId.ShouldBeNull();
    }
}
