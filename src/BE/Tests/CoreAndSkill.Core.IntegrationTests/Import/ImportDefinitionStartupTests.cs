using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Import;

// Kiểm lúc khởi động của định nghĩa nhập — ADR-0158 quyết định 1: một tham số của lệnh tạo có kiểu chưa đổi được từ một ô mà định
// nghĩa không khai ngoại lệ (loại trừ / cột tra cứu) làm HOST KHÔNG KHỞI ĐỘNG, như danh mục quyền. Host thật, không DB (chuỗi kết
// nối không tới được): phép kiểm chạy trước mọi việc nền và không chạm DB.
public class ImportDefinitionStartupTests
{
    [Fact]
    public void ADefinitionWithAParameterThatCannotBeConverted_AndNoException_StopsTheHost_NamingTheParameter()
    {
        using var factory = new CoreWebApplicationFactory(configureServices: services =>
            services.AddScoped<IImportDefinition, UnsupportedImportDefinition>());

        var failure = factory.ShouldFailToStart();

        Describe(failure).ShouldContain("Định nghĩa nhập không hợp lệ");
        Describe(failure).ShouldContain("Tags");
    }

    [Fact]
    public void AValidDefinition_LetsTheHostStart()
    {
        using var factory = new CoreWebApplicationFactory(configureServices: services =>
        {
            services.AddSingleton(new RoleImportBehavior());
            services.AddScoped<IImportDefinition, RoleImportTestDefinition>();
        });

        Should.NotThrow(() => factory.CreateHttpsClient());
    }

    [Fact]
    public void WithoutAnyDefinition_ThatIsCoreToday_TheHostStarts()
    {
        using var factory = new CoreWebApplicationFactory();

        Should.NotThrow(() => factory.CreateHttpsClient());
    }

    // Ngoại lệ có thể bị bọc bởi tầng khởi động host.
    private static string Describe(Exception exception)
    {
        var parts = new List<string>();
        for (var current = exception; current is not null; current = current.InnerException)
            parts.Add(current.Message);

        return string.Join(" | ", parts);
    }
}
