using CoreAndSkill.Core.Domain.Common;
using Microsoft.AspNetCore.Identity;

namespace CoreAndSkill.Core.Infrastructure.Identity;

// Vai trò — DỮ LIỆU, không phải hằng số trong code (luật S1). docs/database/schema-core.md §4.2.
//
// Description và IsSystem mang `private set` (docs/quy-uoc/be-entity-domain.md §1.4): EF vật liệu hoá qua setter riêng;
// RoleStore của Identity không ghi hai field này. IsSystem chỉ đặt lúc tạo (seed đơn vị mới — ITenantSeedSource).
// Description ghi lúc tạo (NewRole) và lúc sửa (ChangeDescription) — vai trò hệ thống cũng đổi được mô tả (roles.md §3).
public class AppRole : IdentityRole<Guid>, ITenantScoped, IAuditableEntity
{
    public Guid TenantId { get; init; }

    public string? CreatedBy { get; set; }
    public string? UpdatedBy { get; set; }
    public DateTimeOffset? CreatedAt { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }

    public string? Description { get; private set; }
    public bool IsSystem { get; private set; }

    public AppRole()
    {
        Id = EntityId.New();
    }

    public static AppRole NewRole(string name, bool isSystem = false, string? description = null)
        => new() { Name = name, IsSystem = isSystem, Description = description };

    public void ChangeDescription(string? description) => Description = description;
}
