using CoreAndSkill.Core.Application.Import;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace CoreAndSkill.Core.Infrastructure.Import;

// Kiểm mọi IImportDefinition NGAY lúc khởi động — ADR-0158 quyết định 1, cùng khuôn PermissionCatalogValidationHostedService: một
// tham số của lệnh tạo có kiểu chưa đổi được mà định nghĩa không khai ngoại lệ (loại trừ / cột tra cứu) làm host KHÔNG KHỞI ĐỘNG.
// Không có lớp này, lỗi chỉ lộ ở lần nhập đầu tiên — tức ở người dùng, không ở máy dev. Định nghĩa là Scoped (dùng DbContext để tra
// khoá) nên kiểm trong một scope riêng. Chưa định nghĩa nào đăng ký (Core hôm nay) thì không làm gì.
internal sealed class ImportDefinitionValidationHostedService(
    IServiceScopeFactory scopeFactory, ILogger<ImportDefinitionValidationHostedService> logger) : IHostedService
{
    public Task StartAsync(CancellationToken cancellationToken)
    {
        using var scope = scopeFactory.CreateScope();
        var definitions = scope.ServiceProvider.GetServices<IImportDefinition>().ToList();

        var problems = ImportDefinitionCheck.Problems(definitions);
        if (problems.Count > 0)
            throw new InvalidOperationException("Định nghĩa nhập không hợp lệ — host không khởi động: " + string.Join(" | ", problems.Select(p => p.ToString())));

        logger.LogInformation("Định nghĩa nhập hợp lệ: {Count} định nghĩa.", definitions.Count);
        return Task.CompletedTask;
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;
}
