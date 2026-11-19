using System.ComponentModel.DataAnnotations;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Configuration;
using CoreAndSkill.Core.Application.Outbox;
using CoreAndSkill.Core.Application.Tenants;
using CoreAndSkill.Core.Domain.Common;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;

namespace CoreAndSkill.Core.Web.Commands;

// Runner lệnh vận hành — docs/quy-uoc/be-architecture.md §2.1, §3; docs/adr/0023-dich-vu-tao-don-vi-dung-chung.md.
// Nhận dòng lệnh của host, chạy lệnh bootstrap qua ITenantProvisioningService rồi báo host thoát —
// KHÔNG BAO GIỜ mở cổng. Host chỉ có đúng MỘT dòng: `if (await app.RunCoreCommandAsync(args)) return;`
public static class CoreCommandRunner
{
    public static async Task<bool> RunCoreCommandAsync(this WebApplication app, string[] args)
    {
        if (args.Length == 0 || !string.Equals(args[0], "core", StringComparison.Ordinal))
            return false;

        if (args.Length < 2)
        {
            await Console.Error.WriteLineAsync("Thiếu động từ sau 'core'. Xem docs/quy-uoc/be-architecture.md §3.");
            Environment.ExitCode = 1;
            return true;
        }

        using var scope = app.Services.CreateScope();
        var services = scope.ServiceProvider;

        switch (args[1])
        {
            case "bootstrap":
                await RunBootstrapAsync(services);
                break;

            case "reset-operator-password":
                await RunResetOperatorPasswordAsync(services);
                break;

            case "outbox-replay":
                await RunOutboxReplayAsync(services, args[2..]);
                break;

            case "seed-tenant-defaults":
                await RunSeedTenantDefaultsAsync(services, args[2..]);
                break;

            default:
                await Console.Error.WriteLineAsync($"Lệnh không xác định: core {args[1]}.");
                Environment.ExitCode = 1;
                break;
        }

        return true;
    }

    // docs/adr/0023-dich-vu-tao-don-vi-dung-chung.md §3. Kiểm đủ đầu vào TRƯỚC dòng ghi đầu tiên —
    // docs/quy-uoc/be-architecture.md §4.4 (ngoại lệ CoreBootstrapOptions, KHÔNG ValidateOnStart).
    //
    // Đường này chạy trước app.Run() nên KHÔNG hosted service nào khởi động — kể cả phép kiểm nguồn seed lúc khởi động.
    // Nguồn seed được kiểm bên trong CreateTenantAsync, trước dòng ghi đầu tiên (TenantSeedValidator); runner không kiểm
    // lại, chỉ báo mã lỗi service trả.
    // internal: test gọi thẳng với một IServiceProvider dựng tay — cùng lý do với RunOutboxReplayAsync.
    internal static async Task RunBootstrapAsync(IServiceProvider services)
    {
        var options = services.GetRequiredService<IOptions<CoreBootstrapOptions>>().Value;

        if (!TryValidate(options, out var errors))
        {
            await Console.Error.WriteLineAsync("Cấu hình Core:Bootstrap:* thiếu hoặc không hợp lệ. Không ghi dòng nào:");
            foreach (var error in errors)
                await Console.Error.WriteLineAsync($"  - {error ?? "Giá trị không hợp lệ."}");
            Environment.ExitCode = 1;
            return;
        }

        var provisioning = services.GetRequiredService<ITenantProvisioningService>();
        var uow = services.GetRequiredService<IUnitOfWork>();

        // Hai lời gọi, HAI transaction (ADR-0023 §1): đơn vị hệ thống đã commit mà đơn vị nghiệp vụ hỏng thì
        // chạy lại lệnh — quy tắc 3 bỏ qua phần đã có.
        var systemResult = await InTransactionAsync(uow, ct => provisioning.CreateTenantAsync(
            new CreateTenantInput(
                options.SystemTenantCode,
                options.SystemTenantName,
                IsSystem: true,
                options.OperatorUserName,
                options.OperatorPassword,
                AdminHasPermissionBypass: false,
                AdminIsSystemOperator: true,
                AdminEmail: options.OperatorEmail),
            ct));

        if (systemResult.IsFailure)
        {
            await Console.Error.WriteLineAsync(
                $"Lỗi tạo đơn vị hệ thống: {DescribeError(systemResult.Error!)}");
            await ReportFieldErrorsAsync(systemResult.Error!, OperatorAccountKeys);
            Environment.ExitCode = 1;
            return;
        }

        Console.WriteLine(systemResult.Value.TenantWasCreated
            ? $"Đã tạo đơn vị hệ thống '{options.SystemTenantCode}' và tài khoản vận hành '{options.OperatorUserName}'."
            : $"Đơn vị hệ thống '{options.SystemTenantCode}' đã có — bỏ qua.");

        var firstResult = await InTransactionAsync(uow, ct => provisioning.CreateTenantAsync(
            new CreateTenantInput(
                options.FirstTenantCode,
                options.FirstTenantName,
                IsSystem: false,
                options.AdminUserName,
                options.AdminPassword,
                AdminHasPermissionBypass: true,
                AdminIsSystemOperator: false,
                AdminEmail: options.AdminEmail),
            ct));

        if (firstResult.IsFailure)
        {
            await Console.Error.WriteLineAsync(
                $"Lỗi tạo đơn vị nghiệp vụ đầu tiên: {DescribeError(firstResult.Error!)}");
            await ReportFieldErrorsAsync(firstResult.Error!, AdminAccountKeys);
            Environment.ExitCode = 1;
            return;
        }

        Console.WriteLine(firstResult.Value.TenantWasCreated
            ? $"Đã tạo đơn vị nghiệp vụ đầu tiên '{options.FirstTenantCode}' và tài khoản quản trị '{options.AdminUserName}'."
            : $"Đơn vị nghiệp vụ đầu tiên '{options.FirstTenantCode}' đã có — bỏ qua.");
    }

    // docs/adr/0023-dich-vu-tao-don-vi-dung-chung.md §5. Đường DUY NHẤT đặt lại mật khẩu tài khoản
    // vận hành — không endpoint nào làm được việc này.
    private static async Task RunResetOperatorPasswordAsync(IServiceProvider services)
    {
        var options = services.GetRequiredService<IOptions<CoreBootstrapOptions>>().Value;

        if (string.IsNullOrWhiteSpace(options.OperatorUserName) || string.IsNullOrWhiteSpace(options.OperatorPassword))
        {
            await Console.Error.WriteLineAsync(
                "Thiếu Core:Bootstrap:OperatorUserName hoặc Core:Bootstrap:OperatorPassword. Không ghi dòng nào.");
            Environment.ExitCode = 1;
            return;
        }

        var provisioning = services.GetRequiredService<ITenantProvisioningService>();
        var result = await InTransactionAsync(
            services.GetRequiredService<IUnitOfWork>(),
            ct => provisioning.ResetOperatorPasswordAsync(options.OperatorUserName, options.OperatorPassword, ct));

        if (result.IsFailure)
        {
            await Console.Error.WriteLineAsync(
                $"Lỗi: {DescribeError(result.Error!)}");
            await ReportFieldErrorsAsync(result.Error!, OperatorAccountKeys);
            Environment.ExitCode = 1;
            return;
        }

        Console.WriteLine($"Đã đặt lại mật khẩu tài khoản vận hành '{options.OperatorUserName}'.");
    }

    // docs/database/script-runbook.md §10, docs/quy-uoc/be-architecture.md §3 (bảng "Lệnh của runner").
    // Tham số sau động từ chỉ CHỌN ĐỐI TƯỢNG: `--id <id>` (một dòng) HOẶC `--all-dead` (mọi dòng dead) —
    // đúng một trong hai. Không có giá trị nào đi qua dòng lệnh ngoài định danh dòng. Chỉ chạm dòng `dead`
    // (một dòng pending/done mà phát lại là phát trùng); mỗi dòng ghi một dòng nhật ký kiểm toán.
    // internal: test gọi thẳng với một IServiceProvider giả — không cần dựng cả WebApplication.
    internal static async Task RunOutboxReplayAsync(IServiceProvider services, string[] args)
    {
        var replayAll = args.Contains("--all-dead", StringComparer.Ordinal);
        var idIndex = Array.IndexOf(args, "--id");
        var hasId = idIndex >= 0;

        if (replayAll == hasId)
        {
            await Console.Error.WriteLineAsync("Cần đúng MỘT trong hai: --id <id> hoặc --all-dead. Không ghi dòng nào.");
            Environment.ExitCode = 1;
            return;
        }

        var replay = services.GetRequiredService<IOutboxReplayService>();

        if (replayAll)
        {
            var all = await replay.ReplayAllDeadAsync(CancellationToken.None);
            if (all.IsFailure)
            {
                await Console.Error.WriteLineAsync(
                    $"Lỗi: {DescribeError(all.Error!)}");
                await ReportFieldErrorsAsync(all.Error!, NoConfigKeys);
                Environment.ExitCode = 1;
                return;
            }

            Console.WriteLine($"Đã đặt {all.Value} dòng outbox dead về pending. Bộ phát nhặt ở nhịp quét kế.");
            return;
        }

        if (idIndex + 1 >= args.Length || !Guid.TryParse(args[idIndex + 1], out var id))
        {
            await Console.Error.WriteLineAsync("--id cần một định danh (GUID) hợp lệ. Không ghi dòng nào.");
            Environment.ExitCode = 1;
            return;
        }

        var one = await replay.ReplayAsync(id, CancellationToken.None);
        if (one.IsFailure)
        {
            await Console.Error.WriteLineAsync(
                $"Lỗi: {DescribeError(one.Error!)}");
            await ReportFieldErrorsAsync(one.Error!, NoConfigKeys);
            Environment.ExitCode = 1;
            return;
        }

        Console.WriteLine($"Đã đặt dòng outbox {id} về pending. Bộ phát nhặt ở nhịp quét kế.");
    }

    // docs/database/script-runbook.md §9, ADR-0157 quyết định 11–16. Ghi phần seed còn thiếu cho MỌI đơn vị — nghiệp vụ, hệ
    // thống, đang ngưng — qua cùng hàm ghi mà lệnh tạo đơn vị dùng. Tham số duy nhất: `--dry-run`; tham số lạ thì thoát 1, chưa
    // ghi gì. Kiểm đầu (nguồn seed, khoá quyền có trong core.permission) chạy MỘT lần trước dòng ghi đầu tiên của đơn vị nào.
    // Mỗi đơn vị một transaction, theo thứ tự mã đơn vị: một đơn vị hỏng thì rollback riêng nó, in lỗi, chạy tiếp đơn vị sau.
    // `--dry-run` chạy y hệt rồi rollback mọi đơn vị. Mã thoát: 0 mọi đơn vị xong · 1 kiểm đầu hỏng, hoặc ít nhất một đơn vị hỏng.
    // internal: test gọi thẳng với một IServiceProvider dựng tay — cùng lý do với RunOutboxReplayAsync.
    internal static async Task RunSeedTenantDefaultsAsync(IServiceProvider services, string[] args)
    {
        var unknown = args.Where(a => !string.Equals(a, "--dry-run", StringComparison.Ordinal)).ToList();
        if (unknown.Count > 0)
        {
            await Console.Error.WriteLineAsync(
                $"Tham số không hợp lệ: {string.Join(' ', unknown)}. Tham số duy nhất của lệnh là --dry-run. Không ghi dòng nào.");
            Environment.ExitCode = 1;
            return;
        }

        var dryRun = args.Length > 0;
        var provisioning = services.GetRequiredService<ITenantProvisioningService>();
        var uow = services.GetRequiredService<IUnitOfWork>();

        var prepared = await provisioning.PrepareSeedDefaultsAsync(CancellationToken.None);
        if (prepared.IsFailure)
        {
            await Console.Error.WriteLineAsync(
                $"Kiểm đầu hỏng — chưa ghi dòng nào: {DescribeError(prepared.Error!)}");
            foreach (var (name, value) in prepared.Error!.Params)
                await Console.Error.WriteLineAsync($"  - {name}: {value}");
            await Console.Error.WriteLineAsync(
                "Nếu thiếu khoá quyền: áp script của module trước (docs/database/script-runbook.md §3.4), rồi chạy lại.");
            Environment.ExitCode = 1;
            return;
        }

        if (dryRun)
            Console.WriteLine("--dry-run: chạy y hệt, mỗi đơn vị rollback — không ghi gì.");

        int roles = 0, rolePermissions = 0, menuItems = 0, failed = 0;

        foreach (var target in prepared.Value)
        {
            Result<TenantSeedDefaultsResult> result;
            try
            {
                result = await uow.ExecuteInTransactionAsync(async ct =>
                {
                    var outcome = await provisioning.SeedMissingDefaultsAsync(target.TenantId, ct);
                    return new TransactionOutcome<Result<TenantSeedDefaultsResult>>(outcome, outcome.IsSuccess && !dryRun);
                }, CancellationToken.None);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                // Lỗi hệ thống giữa đơn vị (kết nối, ràng buộc): transaction đã rollback; đơn vị này hỏng, đơn vị sau chạy tiếp.
                failed++;
                await Console.Error.WriteLineAsync(
                    $"Đơn vị '{target.Code}' hỏng — đã rollback riêng đơn vị này: {ex.GetType().Name} — {ex.Message}");
                continue;
            }

            if (result.IsFailure)
            {
                failed++;
                await Console.Error.WriteLineAsync(
                    $"Đơn vị '{target.Code}' hỏng — đã rollback riêng đơn vị này: {DescribeError(result.Error!)}");
                continue;
            }

            foreach (var source in result.Value.Sources)
                Console.WriteLine(
                    $"{target.Code} | {source.SourceName}: thêm {source.Roles} vai trò, {source.RolePermissions} ánh xạ quyền, {source.MenuItems} mục menu.");

            roles += result.Value.Roles;
            rolePermissions += result.Value.RolePermissions;
            menuItems += result.Value.MenuItems;
        }

        Console.WriteLine(
            $"Tổng: thêm {roles} vai trò, {rolePermissions} ánh xạ quyền, {menuItems} mục menu; {failed} đơn vị hỏng.");

        if (failed > 0)
        {
            await Console.Error.WriteLineAsync(
                "Có đơn vị hỏng. Sửa nguyên nhân rồi chạy lại — đơn vị đã xong sẽ báo thêm 0.");
            Environment.ExitCode = 1;
        }
    }

    // Runner đứng ngoài MediatR nên không có TransactionBehavior — tự bọc, CÙNG điều kiện commit với behavior
    // (docs/quy-uoc/be-cqrs-handler.md §5.3): commit chỉ khi Result thành công. ITenantProvisioningService
    // không tự mở transaction (TenantProvisioningService.cs, chú thích đầu lớp).
    private static Task<TResult> InTransactionAsync<TResult>(
        IUnitOfWork uow, Func<CancellationToken, Task<TResult>> operation)
        where TResult : IResult
        => uow.ExecuteInTransactionAsync(async ct =>
        {
            var result = await operation(ct);
            return new TransactionOutcome<TResult>(result, result.IsSuccess);
        }, CancellationToken.None);

    // Khoá fieldErrors của ITenantProvisioningService là tên field của card POST /system/tenants (docs/contracts/tenants.md
    // §2) — người vận hành không gõ những tên đó, họ gõ khoá Core:Bootstrap:*. Mỗi lời gọi tạo tài khoản đọc từ một bộ khoá
    // khác nhau, nên bảng nào đi với lời gọi nào là việc của chỗ gọi. Khoá không có trong bảng thì in nguyên như service trả.
    private static readonly IReadOnlyDictionary<string, string> OperatorAccountKeys = new Dictionary<string, string>(StringComparer.Ordinal)
    {
        ["AdminUserName"] = nameof(CoreBootstrapOptions.OperatorUserName),
        ["AdminEmail"] = nameof(CoreBootstrapOptions.OperatorEmail),
        ["AdminTempPassword"] = nameof(CoreBootstrapOptions.OperatorPassword),
    };

    private static readonly IReadOnlyDictionary<string, string> AdminAccountKeys = new Dictionary<string, string>(StringComparer.Ordinal)
    {
        ["AdminUserName"] = nameof(CoreBootstrapOptions.AdminUserName),
        ["AdminEmail"] = nameof(CoreBootstrapOptions.AdminEmail),
        ["AdminTempPassword"] = nameof(CoreBootstrapOptions.AdminPassword),
    };

    private static readonly IReadOnlyDictionary<string, string> NoConfigKeys = new Dictionary<string, string>(StringComparer.Ordinal);

    // Phần "<mã> — <câu>" của dòng lỗi; nhãn tiếng Việt đứng trước nó ở chỗ gọi (hình dạng 7).
    private static string DescribeError(Error error)
        => $"{error.Code} — {MessageTemplateRenderer.Render(error.MessageTemplate, error.Params)}";

    // Mã gốc KHÔNG nói lỗi nằm ở ô nào (ADMIN_CREATE_FAILED gộp tên đăng nhập, email và mật khẩu) — lý do nằm ở fieldErrors, nên
    // in cả mã lẫn khoá của từng lỗi, kèm tham số (MinLength của chính sách mật khẩu…). Không tham số nào mang mật khẩu:
    // IdentityErrorMapper chỉ đặt tên đăng nhập, email và ngưỡng chính sách vào đó. Dòng đầu ("<việc>: <mã> — <câu>") in
    // ở từng chỗ gọi (docs/quy-uoc/be-cqrs-handler.md §7.2 hình dạng 7 — literal viết thẳng ở đối số của Console.*, không
    // truyền qua tham số của hàm phụ này).
    private static async Task ReportFieldErrorsAsync(Error error, IReadOnlyDictionary<string, string> configKeyByField)
    {
        foreach (var (field, fieldErrors) in error.FieldErrors)
        {
            foreach (var fieldError in fieldErrors)
            {
                var parameters = fieldError.Params.Count == 0
                    ? string.Empty
                    : $" ({string.Join(", ", fieldError.Params.Select(p => $"{p.Key}={p.Value}"))})";

                await Console.Error.WriteLineAsync(
                    $"  - {(configKeyByField.TryGetValue(field, out var configKey) ? $"{field} (khoá {CoreBootstrapOptions.SectionName}:{configKey})" : field)}: {fieldError.Code}{parameters}");
            }
        }
    }

    // Dự phòng ("Giá trị không hợp lệ.") in ở chỗ gọi (RunBootstrapAsync), không ở đây: literal viết thẳng ở đối số
    // của Console.Error.WriteLineAsync — hình dạng 7, docs/quy-uoc/be-cqrs-handler.md §7.2.
    private static bool TryValidate(CoreBootstrapOptions options, out IReadOnlyList<string?> errors)
    {
        var context = new ValidationContext(options);
        var results = new List<ValidationResult>();
        var isValid = Validator.TryValidateObject(options, context, results, validateAllProperties: true);

        errors = results.Select(r => r.ErrorMessage).ToList();
        return isValid;
    }
}
