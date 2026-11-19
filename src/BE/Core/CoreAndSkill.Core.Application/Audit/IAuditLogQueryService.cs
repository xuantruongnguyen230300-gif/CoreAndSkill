using System.Text.Json;
using CoreAndSkill.Core.Application.Common.Paging;

namespace CoreAndSkill.Core.Application.Audit;

// Seam CHỈ ĐỌC cho màn Nhật ký hoạt động — docs/contracts/audit-logs.md. Tách khỏi IAuditTrail (đường GHI). Hiện thực ở
// Core.Infrastructure; mọi phương thức TỰ LỌC tenant_id = đơn vị của ngữ cảnh (luật B12): core.audit_log không có bộ lọc đơn vị toàn
// cục (docs/database/schema-core.md §1.3, miễn trừ thứ ba), nên chỗ duy nhất giữ ranh giới đơn vị là hiện thực này.
//
// KHÔNG trả actorUserId, actorTenantId (định danh đơn vị khác — tinh thần luật M2), KHÔNG version (dòng không ghi đè được).
public sealed record AuditLogListItemDto(
    Guid Id,
    DateTimeOffset OccurredAt,
    string ActorDisplay,
    bool IsCrossTenant,
    string ActionCode,
    string TargetType,
    string TargetId,
    string? TargetDisplay);

// beforeValue, afterValue: đối tượng JSON đúng như đã ghi — KHÔNG lớp che ở đường đọc (luật S13 canh ở đường ghi).
public sealed record AuditLogDetailDto(
    Guid Id,
    DateTimeOffset OccurredAt,
    string ActorDisplay,
    bool IsCrossTenant,
    string ActionCode,
    string TargetType,
    string TargetId,
    string? TargetDisplay,
    JsonElement? BeforeValue,
    JsonElement? AfterValue,
    string? IpAddress,
    string? TraceId);

// From ≤ occurredAt < To — validator đã bảo đảm cả hai có mặt, To > From và To − From ≤ 366 ngày (luật B40). Actor: khớp một phần,
// không phân biệt hoa thường, trên actor_display. ActionCode: khớp đúng. Chỉ sắp theo occurredAt; tiêu chí phụ là id (UUID v7, cùng chiều).
public sealed record AuditLogSearchCriteria(
    int Page,
    int PageSize,
    bool SortDescending,
    DateTimeOffset From,
    DateTimeOffset To,
    string? Actor,
    string? ActionCode);

public interface IAuditLogQueryService
{
    Task<PagedList<AuditLogListItemDto>> SearchAsync(AuditLogSearchCriteria criteria, CancellationToken ct);

    // null khi không có dòng, HOẶC dòng thuộc đơn vị khác — hai ca không phân biệt được từ bên ngoài.
    Task<AuditLogDetailDto?> FindByIdAsync(Guid id, CancellationToken ct);
}
