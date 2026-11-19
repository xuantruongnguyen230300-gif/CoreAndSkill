using System.Text.Json;

namespace CoreAndSkill.Core.Application.Import;

// Đầu vào của một việc nhập, đi theo dòng outbox (core.job không có cột đầu vào — IJobExecutor.Input là chuỗi mờ): khoá tệp tạm VÀ
// phần trình bày FE đã gửi lúc khởi tạo. Việc chạy sau request nên cần đúng nhãn tiêu đề, nhãn giá trị, khuôn ngày của lúc đó —
// máy chủ không giữ trạng thái nào khác giữa hai request (ADR-0158 quyết định 5, 7). Nội dung tệp không nằm ở đây, chỉ khoá.
internal sealed record ImportJobInput(string File, ImportPresentation? Presentation)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public string Serialize() => JsonSerializer.Serialize(this, JsonOptions);

    // null khi không đọc được — việc `failed` với SourceUnreadable, như tệp tạm hết hạn.
    public static ImportJobInput? Parse(string? input)
    {
        if (string.IsNullOrEmpty(input))
            return null;

        try
        {
            var parsed = JsonSerializer.Deserialize<ImportJobInput>(input, JsonOptions);
            return parsed is { File.Length: > 0 } ? parsed : null;
        }
        catch (JsonException)
        {
            return null;
        }
    }
}
