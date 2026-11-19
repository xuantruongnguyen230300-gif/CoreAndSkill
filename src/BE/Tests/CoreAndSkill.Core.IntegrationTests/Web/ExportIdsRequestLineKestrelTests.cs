using System.Net;
using System.Text;
using CoreAndSkill.Core.IntegrationTests.Support;
using Microsoft.AspNetCore.Hosting.Server;
using Microsoft.AspNetCore.Hosting.Server.Features;
using Microsoft.Extensions.DependencyInjection;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Web;

// Đo một lần — ADR-0154 quyết định 10 (vế "Đo một lần dòng request 100 id cộng columns", ADR-0148 quyết định 4). Dòng request dài
// nhất mà FE gửi được cho xuất theo id: 100 uuid, đủ sáu cột, cả `format`, `sortBy`, `sortDescending`. Gửi qua KESTREL THẬT của host
// (không qua TestServer — TestServer không áp giới hạn dòng request nào), cấu hình của repo: repo không đặt KestrelServerLimits nào,
// nên trần là mặc định MaxRequestLineSize.
//
// Cặp xanh–đỏ (T12): dòng 100 id lọt Kestrel và tới pipeline (401 vì không đăng nhập — tức là đã qua bước đọc dòng request); dòng
// dài hơn trần bị Kestrel chặn bằng 414 — chứng minh phép đo đang chạm đúng giới hạn thật, không phải một máy chủ không giới hạn.
// Caddy (bản cài Compose) không đo ở đây: Caddyfile không đặt `max_header_size`, trần mặc định của Caddy rộng hơn Kestrel nhiều.
public sealed class ExportIdsRequestLineKestrelTests
{
    private const string Uuid = "0192f3c1-8a4e-7d21-9f10-2b7c5e0a1234";

    internal static string LongestExportTarget(int idCount)
    {
        var target = new StringBuilder("/api/v1/core/users/export?format=xlsx&sortBy=createdAt&sortDescending=true");
        foreach (var column in new[] { "userName", "fullName", "email", "roles", "status", "createdAt" })
            target.Append("&columns=").Append(column);
        for (var i = 0; i < idCount; i++)
            target.Append("&ids=").Append(Uuid);
        return target.ToString();
    }

    [Fact]
    public async Task TheLongestIdsExportRequestLine_FitsKestrelsDefaultLimit_WithRoomToSpare()
    {
        var target = LongestExportTarget(100);
        var requestLine = $"GET {target} HTTP/1.1";

        requestLine.Length.ShouldBe(4282, "số đo ghi ở báo cáo lượt BE ADR-0154 — đổi hình URL thì đo lại");
        requestLine.Length.ShouldBeLessThan(new Microsoft.AspNetCore.Server.Kestrel.Core.KestrelServerOptions().Limits.MaxRequestLineSize);

        var status = await SendThroughRealKestrelAsync(target);

        status.ShouldBe(HttpStatusCode.Unauthorized, "Kestrel nhận dòng request và chuyển vào pipeline — 401 là của lớp xác thực");
    }

    [Fact]
    public async Task ARequestLineOverKestrelsLimit_IsRejectedBeforeThePipeline_SoTheMeasurementAboveIsReal()
    {
        var limit = new Microsoft.AspNetCore.Server.Kestrel.Core.KestrelServerOptions().Limits.MaxRequestLineSize;
        var ids = 1;
        while ($"GET {LongestExportTarget(ids)} HTTP/1.1".Length <= limit)
            ids++;

        var status = await SendThroughRealKestrelAsync(LongestExportTarget(ids));

        status.ShouldBe(HttpStatusCode.RequestUriTooLong, $"{ids} id vượt trần {limit} byte — Kestrel phải chặn");
    }

    private static async Task<HttpStatusCode> SendThroughRealKestrelAsync(string target)
    {
        await using var host = new InMemoryCoreHost();
        host.Factory.UseKestrel(0);
        host.Factory.StartServer();

        var address = host.Factory.Services.GetRequiredService<IServer>().Features.Get<IServerAddressesFeature>().ShouldNotBeNull().Addresses.First();
        using var client = new HttpClient { BaseAddress = new Uri(address) };
        using var response = await client.GetAsync(target);
        return response.StatusCode;
    }
}
