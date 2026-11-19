using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Auth;

// [AuthenticatedOnly] ở Core.Web đã đảm bảo ICurrentUser.UserId và ITenantContext.TenantId có giá
// trị trước khi tới đây. UserSummary/tenant không tìm thấy là dữ liệu không nhất quán (phiên hợp
// lệ nhưng bản ghi biến mất) — lỗi NGOÀI DỰ KIẾN (docs/quy-uoc/be-entity-domain.md §3.4), ném thay
// vì trả Result.
internal sealed class GetCurrentSessionQueryHandler(
    ICurrentUser currentUser,
    ITenantContext tenantContext,
    ITenantLookup tenantLookup,
    IUserLookupService userLookup,
    SessionDtoFactory sessionDtoFactory,
    IOperatorWorkSession? workSession = null)
    : IRequestHandler<GetCurrentSessionQuery, Result<SessionDto>>
{
    public async Task<Result<SessionDto>> Handle(GetCurrentSessionQuery query, CancellationToken ct)
    {
        var userId = currentUser.UserId
            ?? throw new InvalidOperationException("GetCurrentSessionQuery chạy khi chưa xác thực.");
        var tenantId = tenantContext.TenantId
            ?? throw new InvalidOperationException("GetCurrentSessionQuery chạy khi chưa có đơn vị.");

        var userSummary = await userLookup.FindByIdAsync(userId, ct)
            ?? throw new InvalidOperationException("Phiên hợp lệ nhưng không tìm thấy tài khoản.");

        // Endpoint này gác [HomeTenantOnly]: tài khoản của CHÍNH người gọi tra theo đơn vị GỐC (userLookup ở trên đọc đúng dòng của nó
        // dù đang làm việc trong đơn vị khác). Ở chế độ làm việc của tài khoản vận hành, tenantCode/tenantName và `permissions` là của đơn
        // vị đang làm việc — toàn danh mục, do PermissionChecker trả — và `workingTenant` là true (tenants.md §7, auth.md §5).
        var working = workSession?.Current;
        var shownTenantId = working?.WorkingTenantId ?? tenantId;

        var tenant = await tenantLookup.FindByIdAsync(shownTenantId, ct)
            ?? throw new InvalidOperationException("Phiên hợp lệ nhưng không tìm thấy đơn vị.");

        var session = await sessionDtoFactory.BuildAsync(userSummary, tenant, userSummary.MustChangePassword, ct);

        return Result.Success(working is null ? session : session with { WorkingTenant = true });
    }
}
