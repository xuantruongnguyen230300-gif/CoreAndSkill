using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Core.Application.Jobs;
using CoreAndSkill.Core.Application.Tabular;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;

namespace CoreAndSkill.Modules.NongNghiep.IntegrationTests.Support;

// Tệp nhập dựng trong test — CSV đủ cho các ca của danh mục (không cột số hay ngày của Excel). Khuôn của TrungTamImportKit, rút gọn.
internal static class ImportFiles
{
    public static byte[] Csv(params string[] lines) => new UTF8Encoding(false).GetBytes(string.Join("\n", lines) + "\n");

    // Đọc một tệp bảng (mẫu / dòng lỗi) bằng chính bộ đọc của Core, lấy từ DI của host (TabularReader là internal của Core.Infrastructure): (tiêu đề, các dòng).
    public static async Task<(IReadOnlyList<string> Headers, List<TabularRow> Rows)> ReadAsync(NongNghiepTestHost host, byte[] bytes)
    {
        await using var buffer = new MemoryStream(bytes);
        await using var source = await host.Services.GetRequiredService<ITabularReader>().OpenAsync(buffer, default);
        var rows = new List<TabularRow>();
        await foreach (var row in source.ReadRowsAsync(default))
            rows.Add(row);

        return (source.Headers, rows);
    }
}

// Kết quả một lần nhập chạy tới cùng: việc nền đã chạy xong, kết quả việc, tệp dòng lỗi (nếu có).
internal sealed record ImportOutcome(
    Guid JobId,
    string Status,
    int TotalRows,
    int Succeeded,
    int FailedCount,
    IReadOnlyList<string> IgnoredColumns,
    IReadOnlyList<string> FailureHeaders,
    IReadOnlyList<TabularRow> FailureRows)
{
    // Giá trị của cột Lỗi ("Lỗi" trong phần trình bày của test) của dòng lỗi thứ i.
    public string ErrorOf(int index, string errorColumn = "Lỗi") => FailureRows[index].Values[errorColumn] ?? string.Empty;
}

internal static class ImportRunner
{
    // Bộ phát nền bị gỡ khỏi host (B4DockerHost) — test tự chạy việc: lấy khoá tệp tạm từ dòng outbox của việc rồi gọi JobRunner, đúng đường của ImportJobDatabaseTests ở Core.
    // Tới đây `jobId` đã là thứ endpoint thật trả về.
    public static async Task<ImportOutcome> RunAsync(NongNghiepTestHost host, Guid jobId)
    {
        var db = host.Db;
        var inputs = await db.QueryAsync(
            "SELECT payload ->> 'input' FROM core.outbox_message WHERE event_type = 'core.job.queued.v1' AND payload ->> 'jobId' = @id",
            r => r.GetString(0),
            new NpgsqlParameter("id", jobId.ToString()));
        var input = inputs.ShouldHaveSingleItem("endpoint nhập phải để lại đúng một dòng outbox của việc");

        await host.InScopeAsync(async sp =>
        {
            await sp.GetRequiredService<JobRunner>().RunAsync(jobId, input, CancellationToken.None);
            return 0;
        });

        var job = (await db.QueryAsync(
            "SELECT status, result::text, result_file_id FROM core.job WHERE id = @id",
            r => (Status: r.GetString(0), Result: r.IsDBNull(1) ? null : r.GetString(1), FileId: r.IsDBNull(2) ? (Guid?)null : r.GetGuid(2)),
            new NpgsqlParameter("id", jobId))).Single();

        if (job.Result is null)
            return new ImportOutcome(jobId, job.Status, 0, 0, 0, [], [], []);

        using var result = JsonDocument.Parse(job.Result);
        var root = result.RootElement;

        IReadOnlyList<string> headers = [];
        IReadOnlyList<TabularRow> rows = [];
        if (job.FileId is { } fileId)
        {
            var key = (await db.QueryAsync(
                "SELECT storage_key FROM core.file WHERE id = @id", r => r.GetString(0), new NpgsqlParameter("id", fileId))).Single();

            var bytes = await host.InScopeAsync(async sp =>
            {
                var opened = await sp.GetRequiredService<IFileStorage>().OpenAsync(key, default);
                await using var stream = opened.Value;
                await using var buffer = new MemoryStream();
                await stream.CopyToAsync(buffer);
                return buffer.ToArray();
            });
            (headers, var list) = await ImportFiles.ReadAsync(host, bytes);
            rows = list;
        }

        return new ImportOutcome(
            jobId,
            job.Status,
            root.GetProperty("totalRows").GetInt32(),
            root.GetProperty("succeeded").GetInt32(),
            root.GetProperty("failedCount").GetInt32(),
            root.GetProperty("ignoredColumns").EnumerateArray().Select(c => c.GetString()!).ToList(),
            headers,
            rows);
    }
}

