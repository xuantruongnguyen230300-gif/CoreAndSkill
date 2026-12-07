using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using CoreAndSkill.Tests.Shared;

namespace CoreAndSkill.Modules.TrungTam.IntegrationTests;

// Một lượt phản hồi HTTP của module trung-tam: trạng thái, header, thân thô. Envelope đọc lười — tệp xuất không phải JSON.
internal sealed class ApiReply(HttpStatusCode status, byte[] bytes, HttpResponseMessage response)
{
    private JsonDocument? _document;

    public HttpStatusCode Status { get; } = status;

    public byte[] Bytes { get; } = bytes;

    public string Text => System.Text.Encoding.UTF8.GetString(Bytes);

    public HttpResponseMessage Response { get; } = response;

    public JsonElement Envelope => (_document ??= JsonDocument.Parse(Bytes)).RootElement;

    public JsonElement Data => Envelope.GetProperty("data");

    public string? ErrorCode
        => Envelope.TryGetProperty("error", out var error) && error.ValueKind == JsonValueKind.Object
            ? error.GetProperty("code").GetString()
            : null;

    public Guid CreatedId => Guid.Parse(Data.GetProperty("id").GetString()!);

    // Mô tả đủ để người đọc kết quả đỏ biết lỗi gốc mà không phải mở log: trạng thái + 600 ký tự đầu của thân.
    public string Describe()
    {
        var text = Text;
        return $"HTTP {(int)Status} — {(text.Length > 600 ? text[..600] + "…" : text)}";
    }
}

// Client đã đăng nhập THẬT (cookie phiên + token CSRF) vào một đơn vị; gọi module trung-tam qua /api/v1/trung-tam.
internal sealed class TrungTamApi(CookieBrowser browser, string csrf)
{
    public const string Root = "/api/v1/trung-tam/";

    public Task<ApiReply> GetAsync(string path) => SendAsync(HttpMethod.Get, path, null);

    public Task<ApiReply> PostAsync(string path, object? body = null) => SendAsync(HttpMethod.Post, path, body ?? new { });

    public Task<ApiReply> PutAsync(string path, object body) => SendAsync(HttpMethod.Put, path, body);

    public Task<ApiReply> DeleteAsync(string path) => SendAsync(HttpMethod.Delete, path, null);

    // Nhập tệp: multipart/form-data — phần `file` và phần tuỳ chọn `presentation` (chuỗi JSON), đúng khuôn docs/contracts/exports.md §2.2.
    public async Task<ApiReply> PostFileAsync(string path, byte[] file, string fileName = "tep.csv", string? presentationJson = null)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, Root + path);
        request.Headers.Add("X-XSRF-TOKEN", csrf);

        var form = new MultipartFormDataContent();
        if (presentationJson is not null)
            form.Add(new StringContent(presentationJson, System.Text.Encoding.UTF8), "presentation");

        var content = new ByteArrayContent(file);
        content.Headers.ContentType = new System.Net.Http.Headers.MediaTypeHeaderValue("application/octet-stream");
        form.Add(content, "file", fileName);
        request.Content = form;

        var response = await browser.SendRawAsync(request);
        return new ApiReply(response.StatusCode, await response.Content.ReadAsByteArrayAsync(), response);
    }

    // Phần trình bày dựng sẵn trong test: `labels` = nhãn tiếng Việt FE gửi, `dateFormat`, `errorColumn`.
    public static string Presentation(IReadOnlyDictionary<string, string>? labels, string? dateFormat = "dd/MM/yyyy", string errorColumn = "Lỗi")
        => JsonSerializer.Serialize(new { labels, dateFormat, errorColumn });

    // Token CSRF gửi ở MỌI request: method ghi và GET xuất tệp ([RequireAntiforgery]) đòi nó, GET thường bỏ qua.
    private async Task<ApiReply> SendAsync(HttpMethod method, string path, object? body)
    {
        using var request = new HttpRequestMessage(method, Root + path);
        request.Headers.Add("X-XSRF-TOKEN", csrf);
        if (body is not null)
            request.Content = JsonContent.Create(body);

        var response = await browser.SendRawAsync(request);
        return new ApiReply(response.StatusCode, await response.Content.ReadAsByteArrayAsync(), response);
    }
}
