using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Identity;
using CoreAndSkill.Core.Domain.Common;
using MediatR;

namespace CoreAndSkill.Core.Application.Auth;

// docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md quyết định 2;
// dòng nhật ký — docs/adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md
// quyết định 11. Lần thử lại một lần khi xung đột nằm trong IIdentityService.RevokeSessionsAsync (nơi duy nhất gỡ được bản ghi cũ
// khỏi bộ theo dõi), nên handler chỉ gọi MỘT lần.
//
// Thất bại thì trả Result lỗi — TransactionBehavior không commit, không dòng nhật ký nào được ghi.
internal sealed class LogoutCommandHandler(
    ICurrentUser currentUser,
    IIdentityService identityService,
    IUserLookupService userLookup,
    IAuditTrail auditTrail)
    : IRequestHandler<LogoutCommand, Result>
{
    public async Task<Result> Handle(LogoutCommand command, CancellationToken ct)
    {
        var userId = currentUser.UserId
            ?? throw new InvalidOperationException("LogoutCommand chạy khi chưa xác thực.");

        // Nhãn đích (họ tên tại thời điểm ghi) đọc TRƯỚC phép xoay — xoay xong thì bản ghi vừa đổi stamp, không còn lý do đọc sau.
        var summary = await userLookup.FindByIdAsync(userId, ct);

        var revoked = await identityService.RevokeSessionsAsync(userId, ct);
        if (revoked.IsFailure)
            return revoked;

        auditTrail.Record(new AuditEntry(AuditActions.UserLogout, "core.user", userId.ToString(), summary?.FullName));
        return Result.Success();
    }
}
