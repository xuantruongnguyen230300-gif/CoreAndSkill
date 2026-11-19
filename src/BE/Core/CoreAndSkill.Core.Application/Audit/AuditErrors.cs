using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Application.Audit;

// Catalog lỗi của màn Nhật ký hoạt động — docs/contracts/audit-logs.md §2.
public static class AuditErrors
{
    // Một mã cho HAI ca: không có dòng nào mang id này, và dòng đó thuộc đơn vị khác — không lộ dòng của đơn vị khác có tồn tại
    // (luật B12, docs/adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md
    // quyết định 2).
    public static readonly Error NotFound = new(
        "CORE.AUDIT_LOG.NOT_FOUND", "Không tìm thấy dòng nhật ký.", ErrorType.NotFound);
}
