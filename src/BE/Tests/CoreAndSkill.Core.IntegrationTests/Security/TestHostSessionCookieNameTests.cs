using CoreAndSkill.Core.Application.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Security;

// Host thử đọc appsettings.json của host thật, mà nhánh dự án đổi tên cookie ở đó (docs/quy-uoc/repo-artifact.md §15.6). CookieBrowser tìm cookie
// theo tên của Core (CookieBrowser.SessionCookie), nên CoreWebApplicationFactory đặt lại tên đó — MỘT chỗ cho mọi host dùng CookieBrowser — trừ khi
// test tự khai khoá. Không có ghim này, mọi ca đăng nhập thật đỏ ở dòng "chống test rỗng: đăng nhập phải phát cookie phiên".
public sealed class TestHostSessionCookieNameTests
{
    [Fact]
    public void Host_WhenTheTestDoesNotSetTheSessionCookieName_UsesTheNameCookieBrowserLooksFor()
    {
        using var factory = new CoreWebApplicationFactory();

        factory.Services.GetRequiredService<IOptions<CoreAuthOptions>>().Value.CookieName.ShouldBe(CookieBrowser.SessionCookie);
    }

    // Cả hai cách viết khoá: cấu hình không phân biệt hoa thường, nên bên gọi viết kiểu nào cũng thắng ghim của factory.
    [Theory]
    [InlineData("Core:Auth:CookieName")]
    [InlineData("core:auth:cookiename")]
    public void Host_WhenTheTestSetsTheSessionCookieName_KeepsTheTestsValue(string key)
    {
        using var factory = new CoreWebApplicationFactory(new Dictionary<string, string?>
        {
            ["ConnectionStrings:Core"] = CoreWebApplicationFactory.UnreachableConnectionString,
            [key] = "ten-cookie-do-test-dat",
        });

        factory.Services.GetRequiredService<IOptions<CoreAuthOptions>>().Value.CookieName.ShouldBe("ten-cookie-do-test-dat");
    }
}
