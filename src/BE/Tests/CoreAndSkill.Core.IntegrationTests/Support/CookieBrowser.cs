using System.Net.Http.Json;
using System.Text.Json;

namespace CoreAndSkill.Core.IntegrationTests.Support;

// Một "trình duyệt" tối thiểu cho test cần SAO CHÉP cookie phiên: tự giữ hũ cookie và gắn header `Cookie` bằng tay, vì
// `HandleCookies = true` của WebApplicationFactory giấu hũ cookie trong một handler nội bộ — test không lấy ra được bản sao để phát
// lại ở một "máy khác". Tạo client bằng CreateHttpsClient với HandleCookies = false.
//
// Chỉ hiểu đúng phần Set-Cookie mà ASP.NET Core phát: `tên=giá trị; …`, xoá bằng giá trị rỗng hoặc `expires` năm 1970.
internal sealed class CookieBrowser(HttpClient client)
{
    public const string SessionCookie = "coreandskill.session";
    private const string LoginPath = "/api/v1/core/auth/login";
    private const string TokenPath = "/api/v1/core/antiforgery/token";

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    private readonly Dictionary<string, string> _cookies = new(StringComparer.Ordinal);

    public bool Holds(string cookieName) => _cookies.ContainsKey(cookieName);

    // Bản chụp hũ cookie lúc này — thứ một người sao chép được từ trình duyệt rồi dùng ở nơi khác.
    public IReadOnlyDictionary<string, string> Snapshot() => new Dictionary<string, string>(_cookies, StringComparer.Ordinal);

    public Task<HttpResponseMessage> GetAsync(string path) => SendAsync(new HttpRequestMessage(HttpMethod.Get, path), _cookies);

    // Gửi một request dựng sẵn, gắn cookie của hũ và hút Set-Cookie của phản hồi.
    public Task<HttpResponseMessage> SendRawAsync(HttpRequestMessage request) => SendAsync(request, _cookies);

    // Phát lại một bản chụp cookie, KHÔNG đụng vào hũ của trình duyệt này — "máy khác" cầm bản sao.
    public Task<HttpResponseMessage> GetWithCopyAsync(string path, IReadOnlyDictionary<string, string> copy)
        => SendAsync(new HttpRequestMessage(HttpMethod.Get, path), copy, absorb: false);

    public Task<HttpResponseMessage> PostAsync(string path, string csrfToken, object? body = null)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, path) { Content = JsonContent.Create(body ?? new { }) };
        request.Headers.Add("X-XSRF-TOKEN", csrfToken);
        return SendAsync(request, _cookies);
    }

    // Lấy token CSRF ở trạng thái danh tính hiện tại — token gắn với danh tính LÚC PHÁT (docs/contracts/auth.md §1.1), nên gọi lại
    // sau đăng nhập.
    public async Task<string> GetCsrfTokenAsync()
    {
        using var response = await GetAsync(TokenPath);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<JsonElement>(Json)).GetProperty("data").GetProperty("token").GetString()!;
    }

    // Đăng nhập thật qua HTTP rồi lấy token mới. Trả token CSRF dùng cho các request ghi kế tiếp.
    public async Task<string> LoginAsync(string tenantCode, string userName, string password)
    {
        var anonymousToken = await GetCsrfTokenAsync();
        var login = new HttpRequestMessage(HttpMethod.Post, LoginPath)
        {
            Content = JsonContent.Create(new { tenantCode, userName, password }),
        };
        login.Headers.Add("X-XSRF-TOKEN", anonymousToken);

        using var response = await SendAsync(login, _cookies);
        response.EnsureSuccessStatusCode();
        return await GetCsrfTokenAsync();
    }

    private async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, IReadOnlyDictionary<string, string> cookies, bool absorb = true)
    {
        if (cookies.Count > 0)
            request.Headers.Add("Cookie", string.Join("; ", cookies.Select(c => $"{c.Key}={c.Value}")));

        var response = await client.SendAsync(request);
        if (absorb)
            Absorb(response);
        return response;
    }

    private void Absorb(HttpResponseMessage response)
    {
        if (!response.Headers.TryGetValues("Set-Cookie", out var headers))
            return;

        foreach (var header in headers)
        {
            var pair = header.Split(';', 2)[0];
            var equals = pair.IndexOf('=', StringComparison.Ordinal);
            if (equals <= 0)
                continue;

            var name = pair[..equals].Trim();
            var value = pair[(equals + 1)..].Trim();
            var deleted = value.Length == 0 || header.Contains("expires=Thu, 01 Jan 1970", StringComparison.OrdinalIgnoreCase);

            if (deleted)
                _cookies.Remove(name);
            else
                _cookies[name] = value;
        }
    }
}
