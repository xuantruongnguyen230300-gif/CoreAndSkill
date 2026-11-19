using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Application.Permissions;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Infrastructure.Identity;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Core.Web.Controllers;
using CoreAndSkill.Core.Web.Http;
using CoreAndSkill.Core.Web.Permissions;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Core.IntegrationTests.Import;

// Định nghĩa và controller nhập CHỈ Ở PROJECT TEST — ADR-0158 quyết định 31. Chứng minh khung nhập bằng MỘT lệnh tạo THẬT:
// ánh xạ sang CreateRoleCommand (validator, handler, nhật ký, transaction thật), không controller Core nào có action nhập, không
// khoá quyền nhập nào trong danh mục của Core. Thay RoleImportDefinition chỉ-ở-test cũ — thứ thêm entity thẳng vào ngữ cảnh.

// Cho test điều khiển: giả lập "định nghĩa quên kiểm tồn tại" (đua nhau giữa hai lần nhập) — chỉ DB chặn được bản trùng.
internal sealed class RoleImportBehavior
{
    public bool SkipExistsCheck { get; set; }
}

// Cột `name` do tham số Name của CreateRoleCommand suy ra (bắt buộc: `string` không nhận null) — định nghĩa khai khoá tự nhiên,
// tiền tố tên tệp, và cách tra khoá đã có. Lỗi MAX_LENGTH của validator quy về đúng cột `name`.
internal sealed class RoleImportTestDefinition(CoreDbContext context, RoleImportBehavior behavior) : ImportDefinition<CreateRoleCommand>
{
    public const string ImportType = "test.role.import";

    public override string Type => ImportType;

    public override string FileNamePrefix => "vai-tro-thu";

    // `Description` (tham số tuỳ chọn của CreateRoleCommand) không phải thứ các test nhập này khảo sát — loại trừ để cột nhập đúng
    // một cột `name`; việc cột tuỳ chọn có mặt trong tệp mẫu do test không database của Application kiểm (ScriptedImportDefinition).
    public override IReadOnlyCollection<string> ExcludedProperties => ["Description"];

    public override string NaturalKey(ImportRawRow row)
        => !string.IsNullOrWhiteSpace(row.GetRaw("name"))
            ? row.GetRaw("name")!.Trim().ToUpperInvariant()
            : $"row:{row.RowNumber}";

    public override async Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct)
    {
        if (behavior.SkipExistsCheck)
            return new HashSet<string>();

        var keys = naturalKeys.ToArray();
        var found = await context.Set<AppRole>()
            .Where(r => keys.Contains(r.NormalizedName!))
            .Select(r => r.NormalizedName!)
            .ToListAsync(ct);
        return found.ToHashSet(StringComparer.Ordinal);
    }
}

// Một lệnh tạo có tham số danh sách — kiểu Core chưa đổi được từ một ô. Định nghĩa dùng nó mà không khai ngoại lệ làm host không
// khởi động (ImportDefinitionStartupTests). Không có handler: không bao giờ được gửi.
internal sealed record UnsupportedImportCommand(string Code, IReadOnlyList<Guid> Tags) : CoreAndSkill.Core.Application.Common.Cqrs.ICommand;

internal sealed class UnsupportedImportDefinition : ImportDefinition<UnsupportedImportCommand>
{
    public override string Type => "test.unsupported.import";

    public override string FileNamePrefix => "khong-ho-tro";

    public override string NaturalKey(ImportRawRow row) => row.GetRaw("code") ?? $"row:{row.RowNumber}";

    public override Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct)
        => Task.FromResult<IReadOnlySet<string>>(new HashSet<string>());
}

// Hai action, mỗi action MỘT dòng, kèm hai [RequirePermission] (khoá nhập chỉ-ở-test VÀ khoá của endpoint tạo vai trò), dấu
// [UploadSizeLimit] theo card docs/contracts/exports.md §2. Public và không lồng: chỉ vào host khi test
// gắn assembly này bằng AddApplicationPart.
[ApiController]
[Route(Route)]
public sealed class RoleImportTestController(ISender mediator) : ApiControllerBase
{
    public const string Route = ApiRoutes.V1 + "/test/roles";

    public const string ImportPermission = "test.role.import";

    [HttpPost("import/template")]
    [RequirePermission(ImportPermission)]
    [RequirePermission(CorePermissions.RoleCreate)]
    public async Task<IActionResult> Template([FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] ImportTemplateRequest? request, CancellationToken ct)
        => HandleExport(await mediator.Send(new GetImportTemplateQuery(RoleImportTestDefinition.ImportType, request?.Presentation), ct));

    [HttpPost("import")]
    [UploadSizeLimit]
    [RequirePermission(ImportPermission)]
    [RequirePermission(CorePermissions.RoleCreate)]
    public async Task<IActionResult> Start([FromForm] ImportUploadRequest request, CancellationToken ct)
        => HandleResult(await request.StartAsync(mediator, RoleImportTestDefinition.ImportType, ct));
}

// Khoá nhập chỉ-ở-test KHÔNG nằm trong danh mục quyền của Core (ADR-0158 quyết định 31: không thêm khoá quyền) nên cờ bypass —
// "mọi quyền trong danh mục" — không phủ nó. Bộ kiểm quyền thử cho khoá đó theo quyền tạo vai trò: ai giữ `core.role.create` giữ
// khoá nhập thử. Mọi khoá khác đi đường THẬT của PermissionChecker.
internal sealed class TestImportPermissionChecker(CoreDbContext db) : IPermissionChecker
{
    private readonly CoreAndSkill.Core.Infrastructure.Permissions.PermissionChecker _inner = new(db);

    public async Task<bool> HasPermissionAsync(Guid userId, string permissionKey, CancellationToken ct)
        => await _inner.HasPermissionAsync(
            userId, permissionKey == RoleImportTestController.ImportPermission ? CorePermissions.RoleCreate : permissionKey, ct);

    public Task<IReadOnlySet<string>> GetEffectivePermissionsAsync(Guid userId, CancellationToken ct)
        => _inner.GetEffectivePermissionsAsync(userId, ct);

    public Task<IReadOnlyDictionary<Guid, IReadOnlySet<string>>> GetPermissionsForRolesAsync(IReadOnlyCollection<Guid> roleIds, CancellationToken ct)
        => _inner.GetPermissionsForRolesAsync(roleIds, ct);
}
