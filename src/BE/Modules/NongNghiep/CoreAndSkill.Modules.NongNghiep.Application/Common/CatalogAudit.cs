using System.Text.Json;
using CoreAndSkill.Core.Application.Audit;

namespace CoreAndSkill.Modules.NongNghiep.Application.Common;

// Dòng nhật ký hoạt động của thao tác ghi MỘT bản ghi danh mục (CH-BR-12). Mã hành động `nong-nghiep.<tài nguyên số ít>.<hành động>` — khuôn như
// NongNghiepAuditActions; đích là bản ghi (TargetId = id, TargetDisplay = mã). Giá trị jsonb chỉ chứa thứ đã chọn — mã, tên, cờ hoạt động — không nguyên
// đối tượng đầu vào (luật S13). Ghi qua IAuditTrail trong giao dịch của lệnh: AuditLogInterceptor của Core không thấy entity của module.
public static class CatalogAudit
{
    public const string Create = "create";
    public const string Update = "update";
    public const string Delete = "delete";

    public static string Action(string slug, string action) => $"nong-nghiep.{slug}.{action}";

    public static string Target(string slug) => $"nong-nghiep.{slug}";

    public static AuditEntry Of(string slug, string action, Guid id, string code, object? after = null)
        => new(
            Action(slug, action),
            Target(slug),
            id.ToString(),
            code,
            after is null ? null : JsonSerializer.Serialize(after));
}
