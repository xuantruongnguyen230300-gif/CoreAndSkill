namespace CoreAndSkill.Core.Application.Permissions;

// Danh mục khoá quyền do module cấp — định nghĩa gốc, docs/quy-uoc/be-architecture.md §1.1.
// Core giữ CƠ CHẾ phân quyền; tập KHOÁ là dữ liệu: mỗi module cấp khoá của mình qua seam này, Core
// cấp khoá của chính nó qua cùng seam (danh mục: docs/database/schema-core.md §5.2).
public sealed record PermissionResourceDefinition(
    string Key, // core.permission_resource.key
    string NameKey, // khoá dịch — cột name_key
    string? ModuleKey, // cột module_key; null ⇒ tài nguyên của Core
    int DisplayOrder); // cột display_order

public sealed record PermissionDefinition(
    string Code, // core.permission.code — "<ResourceKey>.<Action>", chữ thường
    string ResourceKey, // Key của một PermissionResourceDefinition trong CÙNG nguồn
    string Action, // cột action
    string NameKey, // khoá dịch — cột name_key
    int DisplayOrder); // cột display_order

public interface IPermissionCatalogSource
{
    IReadOnlyCollection<PermissionResourceDefinition> GetResources();
    IReadOnlyCollection<PermissionDefinition> GetPermissions();
}

// Sáu thao tác chuẩn của một màn — người dùng chốt 2026-11-18, ADR-0159 quyết định 2: đúng thứ tự này; mọi `action` khác là thao
// tác riêng và đứng sau, theo display_order. Một hằng ở Core.Application, cạnh seam danh mục: FE nhận cờ isStandard từ API,
// không giữ bản sao.
public static class StandardPermissionActions
{
    public const string Read = "read";
    public const string Create = "create";
    public const string Update = "update";
    public const string Delete = "delete";
    public const string Export = "export";
    public const string Import = "import";

    public static readonly IReadOnlyList<string> Ordered = [Read, Create, Update, Delete, Export, Import];

    public static bool IsStandard(string action) => Ordered.Contains(action, StringComparer.Ordinal);

    // Vị trí trong thứ tự chuẩn; thao tác riêng đứng sau toàn bộ sáu cột chuẩn.
    public static int OrderOf(string action)
    {
        for (var i = 0; i < Ordered.Count; i++)
        {
            if (string.Equals(Ordered[i], action, StringComparison.Ordinal))
                return i;
        }

        return Ordered.Count;
    }
}
