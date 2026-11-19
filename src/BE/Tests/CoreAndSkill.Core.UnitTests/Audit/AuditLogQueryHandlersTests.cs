using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Auth;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Common;
using NSubstitute;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Audit;

// Handler của hai endpoint đọc nhật ký (docs/contracts/audit-logs.md) và của danh sách đơn vị ẩn danh (docs/contracts/auth.md §12) chỉ điều phối
// seam chỉ-đọc; luật lọc đơn vị (B12) và phép chiếu ba trường (S36) nằm ở hiện thực seam và được canh bằng integration test hai đơn vị.
public class AuditLogQueryHandlersTests
{
    private static readonly DateTimeOffset From = new(2026, 11, 1, 0, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset To = From.AddDays(7);

    private readonly IAuditLogQueryService _auditLogs = Substitute.For<IAuditLogQueryService>();

    [Fact]
    public async Task List_PassesTheWindowAndTrimmedFiltersToTheSeam_AndReturnsItsPage()
    {
        var page = new PagedList<AuditLogListItemDto> { Items = [], Page = 2, PageSize = 5, TotalCount = 11 };
        _auditLogs.SearchAsync(Arg.Any<AuditLogSearchCriteria>(), Arg.Any<CancellationToken>()).Returns(page);
        var handler = new GetAuditLogsListQueryHandler(_auditLogs);

        var result = await handler.Handle(
            new GetAuditLogsListQuery(Page: 2, PageSize: 5, SortDescending: true, From: From, To: To, Actor: "  an  ", ActionCode: " core.user.lock "),
            CancellationToken.None);

        result.Value.ShouldBeSameAs(page);
        await _auditLogs.Received(1).SearchAsync(
            new AuditLogSearchCriteria(2, 5, true, From, To, "an", "core.user.lock"), Arg.Any<CancellationToken>());
    }

    // FE gửi khoảng thời gian kèm múi giờ (audit-logs.md §1, `2026-11-12T00:00:00+07:00`); Npgsql chỉ nhận DateTimeOffset độ lệch 0 cho cột
    // timestamptz, nên seam phải nhận UTC. So bằng `==` thì độ lệch bị bỏ qua (so thời điểm tuyệt đối) — vì vậy khẳng định riêng cả hai:
    // độ lệch bằng 0 VÀ thời điểm không đổi.
    [Theory]
    [InlineData(7)]
    [InlineData(-5)]
    [InlineData(14)]
    [InlineData(-12)]
    public async Task List_AWindowWithANonUtcOffset_ReachesTheSeamWithZeroOffset_AtTheSameInstants(int offsetHours)
    {
        var offset = TimeSpan.FromHours(offsetHours);
        var from = new DateTimeOffset(2026, 11, 12, 0, 0, 0, offset);
        var to = new DateTimeOffset(2026, 11, 13, 0, 0, 0, offset);
        AuditLogSearchCriteria? seen = null;
        _auditLogs.SearchAsync(Arg.Do<AuditLogSearchCriteria>(c => seen = c), Arg.Any<CancellationToken>()).Returns(new PagedList<AuditLogListItemDto>());

        await new GetAuditLogsListQueryHandler(_auditLogs).Handle(new GetAuditLogsListQuery(From: from, To: to), CancellationToken.None);

        seen.ShouldNotBeNull();
        seen.From.Offset.ShouldBe(TimeSpan.Zero, "Npgsql ném khi gặp độ lệch khác 0 cho timestamptz");
        seen.To.Offset.ShouldBe(TimeSpan.Zero);
        seen.From.UtcDateTime.ShouldBe(from.UtcDateTime, "cùng thời điểm tuyệt đối — đổi múi giờ không được dịch cửa sổ");
        seen.To.UtcDateTime.ShouldBe(to.UtcDateTime);
    }

    // Hai đầu có thể mang hai độ lệch khác nhau — mỗi đầu đổi riêng, không lấy độ lệch của đầu này áp cho đầu kia.
    [Fact]
    public async Task List_FromAndToWithDifferentOffsets_EachIsConvertedOnItsOwn()
    {
        var from = new DateTimeOffset(2026, 11, 12, 0, 0, 0, TimeSpan.FromHours(7));
        var to = new DateTimeOffset(2026, 11, 13, 0, 0, 0, TimeSpan.Zero);
        AuditLogSearchCriteria? seen = null;
        _auditLogs.SearchAsync(Arg.Do<AuditLogSearchCriteria>(c => seen = c), Arg.Any<CancellationToken>()).Returns(new PagedList<AuditLogListItemDto>());

        await new GetAuditLogsListQueryHandler(_auditLogs).Handle(new GetAuditLogsListQuery(From: from, To: to), CancellationToken.None);

        seen.ShouldNotBeNull();
        seen.From.ShouldBe(new DateTimeOffset(2026, 11, 11, 17, 0, 0, TimeSpan.Zero));
        seen.From.Offset.ShouldBe(TimeSpan.Zero);
        seen.To.ShouldBe(to);
        seen.To.Offset.ShouldBe(TimeSpan.Zero);
    }

    // Chuỗi chỉ gồm khoảng trắng nghĩa là "không lọc" — không đẩy một mẫu rỗng xuống truy vấn.
    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public async Task List_ABlankFilter_MeansNoFilter(string? blank)
    {
        _auditLogs.SearchAsync(Arg.Any<AuditLogSearchCriteria>(), Arg.Any<CancellationToken>()).Returns(new PagedList<AuditLogListItemDto>());
        var handler = new GetAuditLogsListQueryHandler(_auditLogs);

        await handler.Handle(new GetAuditLogsListQuery(From: From, To: To, Actor: blank, ActionCode: blank), CancellationToken.None);

        await _auditLogs.Received(1).SearchAsync(
            Arg.Is<AuditLogSearchCriteria>(c => c.Actor == null && c.ActionCode == null), Arg.Any<CancellationToken>());
    }

    [Fact]
    public async Task Detail_Found_ReturnsTheRow()
    {
        var id = Guid.NewGuid();
        var row = new AuditLogDetailDto(id, From, "an.nv", false, "core.user.lock", "core.user", "t", null, null, null, null, null);
        _auditLogs.FindByIdAsync(id, Arg.Any<CancellationToken>()).Returns(row);

        var result = await new GetAuditLogByIdQueryHandler(_auditLogs).Handle(new GetAuditLogByIdQuery(id), CancellationToken.None);

        result.Value.ShouldBeSameAs(row);
    }

    // Một mã cho hai ca (không có / thuộc đơn vị khác) — hiện thực seam đã trả null cho cả hai, handler không phân biệt được.
    [Fact]
    public async Task Detail_NotFound_ReturnsTheSingleNotFoundCode()
    {
        var id = Guid.NewGuid();
        _auditLogs.FindByIdAsync(id, Arg.Any<CancellationToken>()).Returns((AuditLogDetailDto?)null);

        var result = await new GetAuditLogByIdQueryHandler(_auditLogs).Handle(new GetAuditLogByIdQuery(id), CancellationToken.None);

        result.Error!.Code.ShouldBe("CORE.AUDIT_LOG.NOT_FOUND");
        result.Error.Type.ShouldBe(ErrorType.NotFound);
    }

    [Fact]
    public async Task LoginTenants_ReturnsExactlyWhatTheSeamListed()
    {
        var tenants = new LoginTenantDto[] { new("DV-A", "Đơn vị A", false), new("HE-THONG", "Hệ thống", true) };
        var loginTenants = Substitute.For<ILoginTenantQueryService>();
        loginTenants.ListActiveAsync(Arg.Any<CancellationToken>()).Returns(tenants);

        var result = await new ListLoginTenantsQueryHandler(loginTenants).Handle(new ListLoginTenantsQuery(), CancellationToken.None);

        result.Value.ShouldBe(tenants);
    }
}
