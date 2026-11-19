using System.Text.Json;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Common.Paging;
using CoreAndSkill.Core.Domain.Audit;
using CoreAndSkill.Core.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Core.Infrastructure.Audit;

// Hiện thực IAuditLogQueryService — chỉ đọc, chiếu thẳng vào DTO (docs/quy-uoc/be-cqrs-handler.md §11.2); docs/contracts/audit-logs.md;
// docs/adr/0161-man-nhat-ky-hoat-dong-chi-doc-khoang-thoi-gian-bat-buoc-loc-don-vi-tuong-minh-them-ghi-sua-nguoi-dung-va-bo-co.md quyết
// định 1–3, 6.
//
// LUẬT B12 — mọi đường đọc core.audit_log TỰ LỌC tenant_id: AuditLog không khai ITenantScoped nên KHÔNG có bộ lọc đơn vị toàn cục
// (docs/database/schema-core.md §1.3, miễn trừ thứ ba). Điều kiện `TenantId == tenantId` đứng ngay ở chỗ dựng truy vấn gốc của CẢ HAI
// phương thức; không đường nào khác trong lớp này chạm db.AuditLogs. Thêm đường đọc thứ hai là xét lại phương án E của ADR-0161.
// Đơn vị là đơn vị của NGỮ CẢNH — với tài khoản vận hành trong chế độ làm việc (ADR-0159 quyết định 19) là đơn vị đang làm việc.
//
// Hiệu năng: mọi truy vấn mang tenant_id và một khoảng occurred_at — đúng chỉ mục (tenant_id, occurred_at DESC). actor, actionCode
// lọc trên các dòng của khoảng đó; totalCount đếm trong khoảng đó, nên khoảng bắt buộc có trần (luật B40) là thứ giữ phép đếm có trần.
internal sealed class AuditLogQueryService(CoreDbContext db, ITenantContext tenantContext) : IAuditLogQueryService
{
    public async Task<PagedList<AuditLogListItemDto>> SearchAsync(AuditLogSearchCriteria criteria, CancellationToken ct)
    {
        var rows = ForTenant()
            .Where(a => a.OccurredAt >= criteria.From && a.OccurredAt < criteria.To);

        if (criteria.Actor is { Length: > 0 } actor)
            rows = rows.Where(a => EF.Functions.ILike(a.ActorDisplay, LikePattern.Contains(actor), LikePattern.EscapeCharacter));

        if (criteria.ActionCode is { Length: > 0 } actionCode)
            rows = rows.Where(a => a.ActionCode == actionCode);

        var totalCount = await rows.CountAsync(ct);

        // Tiêu chí phụ `id` cùng chiều với thời gian: UUID v7 tăng theo thời gian, nên thứ tự toàn phần ổn định kể cả khi hai dòng
        // trùng micro-giây (luật E28).
        var ordered = criteria.SortDescending
            ? rows.OrderByDescending(a => a.OccurredAt).ThenByDescending(a => a.Id)
            : rows.OrderBy(a => a.OccurredAt).ThenBy(a => a.Id);

        var items = await ordered
            .Skip((criteria.Page - 1) * criteria.PageSize)
            .Take(criteria.PageSize)
            .Select(a => new AuditLogListItemDto(
                a.Id,
                a.OccurredAt,
                a.ActorDisplay,
                a.ActorTenantId != null,
                a.ActionCode,
                a.TargetType,
                a.TargetId,
                a.TargetDisplay))
            .ToListAsync(ct);

        return new PagedList<AuditLogListItemDto>
        {
            Items = items,
            Page = criteria.Page,
            PageSize = criteria.PageSize,
            TotalCount = totalCount,
        };
    }

    public async Task<AuditLogDetailDto?> FindByIdAsync(Guid id, CancellationToken ct)
    {
        // Dòng của đơn vị khác không qua được ForTenant — cùng kết quả với id không có (luật B12, M7).
        var row = await ForTenant()
            .Where(a => a.Id == id)
            .Select(a => new
            {
                a.Id,
                a.OccurredAt,
                a.ActorDisplay,
                IsCrossTenant = a.ActorTenantId != null,
                a.ActionCode,
                a.TargetType,
                a.TargetId,
                a.TargetDisplay,
                a.BeforeValue,
                a.AfterValue,
                a.IpAddress,
                a.TraceId,
            })
            .SingleOrDefaultAsync(ct);

        if (row is null)
            return null;

        return new AuditLogDetailDto(
            row.Id,
            row.OccurredAt,
            row.ActorDisplay,
            row.IsCrossTenant,
            row.ActionCode,
            row.TargetType,
            row.TargetId,
            row.TargetDisplay,
            ParseJson(row.BeforeValue),
            ParseJson(row.AfterValue),
            row.IpAddress?.ToString(),
            row.TraceId);
    }

    // CHỖ DUY NHẤT dựng truy vấn gốc trên core.audit_log của lớp này — luật B12.
    private IQueryable<AuditLog> ForTenant()
    {
        var tenantId = tenantContext.TenantId
            ?? throw new InvalidOperationException(
                "Đọc nhật ký kiểm toán khi không có đơn vị trong ngữ cảnh — không bao giờ đọc không lọc đơn vị (luật B12).");

        return db.AuditLogs.AsNoTracking().Where(a => a.TenantId == tenantId);
    }

    // Cột jsonb giữ đúng chuỗi JSON đã ghi; trả ra như đối tượng JSON, không phải chuỗi chứa JSON. Giá trị hỏng cú pháp (không thể
    // xảy ra với jsonb) bị bỏ thay vì làm hỏng cả màn.
    private static JsonElement? ParseJson(string? json)
    {
        if (string.IsNullOrWhiteSpace(json))
            return null;

        try
        {
            using var document = JsonDocument.Parse(json);
            return document.RootElement.Clone();
        }
        catch (JsonException)
        {
            return null;
        }
    }
}
