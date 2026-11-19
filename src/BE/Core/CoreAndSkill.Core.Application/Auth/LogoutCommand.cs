using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Core.Application.Auth;

// POST /api/v1/core/auth/logout — docs/contracts/auth.md §4. Xoay security stamp của CHÍNH người gọi, nên mọi phiên của tài khoản
// đó trên mọi máy hết hiệu lực (docs/adr/0160-dang-xuat-xoay-security-stamp-huy-moi-phien-quan-tri-buoc-dang-xuat-mot-nguoi-khong-them-bang-phien.md
// quyết định 2). Không tham số: người gọi lấy từ phiên. Chạy trong transaction của TransactionBehavior — phép xoay và dòng nhật ký
// core.user.logout cùng số phận. Việc xoá cookie của trình duyệt đang gọi là của controller, không phải của lệnh này.
public sealed record LogoutCommand : ICommand;
