using System.IO.Compression;
using System.Security;
using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Core.Application.Jobs;
using CoreAndSkill.Core.Application.Tabular;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;

namespace CoreAndSkill.Modules.TrungTam.IntegrationTests;

// Tệp nhập dựng trong test. CSV đủ cho hầu hết ca; `.xlsx` dựng tay cho ba thứ CSV không có: ô SỐ (Excel làm mất số 0 đầu — HS-AC-03.6), ô NGÀY
// kiểu ngày của Excel (số sê-ri + định dạng ngày — CH-BR-10), và chữ ký tệp nén. Tệp tối thiểu nhưng đúng khuôn OOXML mà bộ đọc của Core đọc.
internal static class ImportFiles
{
    public static byte[] Csv(params string[] lines) => new UTF8Encoding(false).GetBytes(string.Join("\n", lines) + "\n");

    // Một ô `.xlsx`: chữ, số, hay ngày (ghi số sê-ri của Excel kèm định dạng ngày).
    public abstract record Cell
    {
        public static Cell Text(string value) => new TextCell(value);

        public static Cell Number(double value) => new NumberCell(value);

        public static Cell Date(DateOnly value) => new DateCell(value);

        public static readonly Cell Blank = new BlankCell();
    }

    private sealed record TextCell(string Value) : Cell;

    private sealed record NumberCell(double Value) : Cell;

    private sealed record DateCell(DateOnly Value) : Cell;

    private sealed record BlankCell : Cell;

    public static byte[] Xlsx(IReadOnlyList<string> headers, params IReadOnlyList<Cell>[] rows)
    {
        var sheet = new StringBuilder("<?xml version=\"1.0\" encoding=\"UTF-8\"?><worksheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><sheetData>");

        void Row(int number, IEnumerable<Cell> cells)
        {
            sheet.Append("<row r=\"").Append(number).Append("\">");
            var column = 0;
            foreach (var cell in cells)
            {
                var reference = $"{(char)('A' + column++)}{number}";
                switch (cell)
                {
                    case TextCell t:
                        sheet.Append($"<c r=\"{reference}\" t=\"inlineStr\"><is><t xml:space=\"preserve\">{SecurityElement.Escape(t.Value)}</t></is></c>");
                        break;
                    case NumberCell n:
                        sheet.Append($"<c r=\"{reference}\"><v>{n.Value.ToString(System.Globalization.CultureInfo.InvariantCulture)}</v></c>");
                        break;
                    case DateCell d:
                        sheet.Append($"<c r=\"{reference}\" s=\"1\"><v>{d.Value.ToDateTime(TimeOnly.MinValue).ToOADate().ToString(System.Globalization.CultureInfo.InvariantCulture)}</v></c>");
                        break;
                }
            }

            sheet.Append("</row>");
        }

        Row(1, headers.Select(Cell.Text));
        for (var i = 0; i < rows.Length; i++)
            Row(i + 2, rows[i]);
        sheet.Append("</sheetData></worksheet>");

        using var output = new MemoryStream();
        using (var zip = new ZipArchive(output, ZipArchiveMode.Create, leaveOpen: true))
        {
            void Entry(string name, string xml)
            {
                using var writer = new StreamWriter(zip.CreateEntry(name).Open(), new UTF8Encoding(false));
                writer.Write(xml);
            }

            Entry("[Content_Types].xml", "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Types xmlns=\"http://schemas.openxmlformats.org/package/2006/content-types\"><Default Extension=\"rels\" ContentType=\"application/vnd.openxmlformats-package.relationships+xml\"/><Default Extension=\"xml\" ContentType=\"application/xml\"/><Override PartName=\"/xl/workbook.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml\"/><Override PartName=\"/xl/worksheets/sheet1.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml\"/><Override PartName=\"/xl/styles.xml\" ContentType=\"application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml\"/></Types>");
            Entry("_rels/.rels", "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument\" Target=\"xl/workbook.xml\"/></Relationships>");
            Entry("xl/workbook.xml", "<?xml version=\"1.0\" encoding=\"UTF-8\"?><workbook xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\"><sheets><sheet name=\"Sheet1\" sheetId=\"1\" r:id=\"rId1\"/></sheets></workbook>");
            Entry("xl/_rels/workbook.xml.rels", "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Relationships xmlns=\"http://schemas.openxmlformats.org/package/2006/relationships\"><Relationship Id=\"rId1\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet\" Target=\"worksheets/sheet1.xml\"/><Relationship Id=\"rId2\" Type=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles\" Target=\"styles.xml\"/></Relationships>");
            // Hai kiểu ô: 0 = chung, 1 = định dạng ngày dựng sẵn của Excel (numFmtId 14).
            Entry("xl/styles.xml", "<?xml version=\"1.0\" encoding=\"UTF-8\"?><styleSheet xmlns=\"http://schemas.openxmlformats.org/spreadsheetml/2006/main\"><cellXfs count=\"2\"><xf numFmtId=\"0\"/><xf numFmtId=\"14\" applyNumberFormat=\"1\"/></cellXfs></styleSheet>");
            Entry("xl/worksheets/sheet1.xml", sheet.ToString());
        }

        return output.ToArray();
    }

    // Đọc một tệp bảng (mẫu / dòng lỗi) bằng chính bộ đọc của Core, lấy từ DI của host (TabularReader là internal của Core.Infrastructure,
    // project test của module không dựng thẳng được): (tiêu đề, các dòng).
    public static async Task<(IReadOnlyList<string> Headers, List<TabularRow> Rows)> ReadAsync(TrungTamTestHost host, byte[] bytes)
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
    Guid? ResultFileId,
    IReadOnlyList<string> FailureHeaders,
    IReadOnlyList<TabularRow> FailureRows,
    string? FailureFileName,
    byte[]? FailureBytes)
{
    // Giá trị của cột Lỗi ("Lỗi" trong phần trình bày của test) của dòng lỗi thứ i.
    public string ErrorOf(int index, string errorColumn = "Lỗi") => FailureRows[index].Values[errorColumn] ?? string.Empty;
}

internal static class ImportRunner
{
    // Bộ phát nền bị gỡ khỏi host (B4DockerHost) — test tự chạy việc: lấy khoá tệp tạm từ dòng outbox của việc rồi gọi JobRunner, đúng đường của
    // ImportJobDatabaseTests ở Core. Tới đây `jobId` đã là thứ endpoint thật trả về.
    public static async Task<ImportOutcome> RunAsync(TrungTamTestHost host, TrungTamWorld world, Guid jobId)
    {
        var db = host.Db;
        var inputs = await db.QueryAsync(
            "SELECT payload ->> 'input' FROM core.outbox_message WHERE event_type = 'core.job.queued.v1' AND payload ->> 'jobId' = @id",
            r => r.GetString(0),
            new NpgsqlParameter("id", jobId.ToString()));
        var input = inputs.ShouldHaveSingleItem("endpoint nhập phải để lại đúng một dòng outbox của việc");

        await host.InScopeAsync(world, async sp =>
        {
            await sp.GetRequiredService<JobRunner>().RunAsync(jobId, input, CancellationToken.None);
            return 0;
        });

        var job = (await db.QueryAsync(
            "SELECT status, result::text, result_file_id FROM core.job WHERE id = @id",
            r => (Status: r.GetString(0), Result: r.IsDBNull(1) ? null : r.GetString(1), FileId: r.IsDBNull(2) ? (Guid?)null : r.GetGuid(2)),
            new NpgsqlParameter("id", jobId))).Single();

        if (job.Result is null)
            return new ImportOutcome(jobId, job.Status, 0, 0, 0, [], job.FileId, [], [], null, null);

        using var result = JsonDocument.Parse(job.Result);
        var root = result.RootElement;

        IReadOnlyList<string> headers = [];
        IReadOnlyList<TabularRow> rows = [];
        string? fileName = null;
        byte[]? failureBytes = null;
        if (job.FileId is { } fileId)
        {
            var file = (await db.QueryAsync(
                "SELECT storage_key, original_name FROM core.file WHERE id = @id",
                r => (Key: r.GetString(0), Name: r.GetString(1)), new NpgsqlParameter("id", fileId))).Single();
            fileName = file.Name;

            var bytes = await host.InScopeAsync(world, async sp =>
            {
                var opened = await sp.GetRequiredService<IFileStorage>().OpenAsync(file.Key, default);
                await using var stream = opened.Value;
                await using var buffer = new MemoryStream();
                await stream.CopyToAsync(buffer);
                return buffer.ToArray();
            });
            failureBytes = bytes;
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
            job.FileId,
            headers,
            rows,
            fileName,
            failureBytes);
    }
}
