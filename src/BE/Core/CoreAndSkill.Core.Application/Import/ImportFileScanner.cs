using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Configuration;
using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Core.Application.Import;

// Kết quả quét tệp: số dòng dữ liệu, khoá tự nhiên của từng dòng (cho tra khoá đã có theo lô), và giá trị hiển thị của các cột tra
// cứu (cho tra cứu theo lô).
internal sealed record ImportScan(int RowCount, IReadOnlyList<string> Keys, IReadOnlyDictionary<string, HashSet<string>> LookupValues);

internal sealed record ImportInspection(ImportSession Session, ImportScan Scan);

// Phần dùng chung của ba bước nhập: kiểm tệp, khớp tiêu đề, đếm dòng, tra khoá đã có theo lô.
internal static class ImportFileScanner
{
    // Cỡ một lô khoá gửi cho IImportDefinition.FindExistingKeysAsync — một lời gọi cho nhiều khoá, không từng khoá.
    private const int KeyBatchSize = 5_000;

    // Lỗi `File` của CORE.VALIDATION.FAILED — thiếu tệp, tệp rỗng, sai định dạng. Nội dung tệp không vào thông điệp.
    public static Error InvalidFile(Error fieldError)
        => CommonErrors.ValidationFailed.WithFieldErrors(
            new Dictionary<string, IReadOnlyList<FieldError>>
            {
                ["File"] = [new FieldError(fieldError.Code, new Dictionary<string, string>())],
            });

    // Kiểm tệp rồi quét: dung lượng, phần trình bày, tiêu đề, trần số dòng — THỨ TỰ này, và TRƯỚC khi ghi bất cứ thứ gì (ngay
    // trong request nhập: lỗi cả tệp về ngay, không tạo việc nền, không ghi tệp tạm — ADR-0158 quyết định 5). Stream phải seekable; trả lại ở vị trí 0.
    public static async Task<Result<ImportInspection>> InspectAsync(
        IImportDefinition definition,
        ImportPresentation? presentation,
        ITabularReader reader,
        Stream content,
        CoreImportOptions importOptions,
        CoreFileOptions fileOptions,
        CancellationToken ct)
    {
        if (!content.CanSeek)
            return Result.Failure<ImportInspection>(InvalidFile(CommonErrors.Format));

        if (content.Length == 0)
            return Result.Failure<ImportInspection>(InvalidFile(CommonErrors.Required));

        // Trần dung lượng ở tầng ứng dụng (tầng máy chủ web đã chặn trước ở UploadSizeLimitAttribute).
        var maxBytes = (long)fileOptions.MaxUploadMb * 1024 * 1024;
        if (content.Length > maxBytes)
            return Result.Failure<ImportInspection>(FileErrors.TooLarge.WithParams(("MaxBytes", maxBytes)));

        content.Position = 0;
        ImportSession session;
        ImportScan scan;
        try
        {
            await using var source = await reader.OpenAsync(content, ct);

            var created = ImportSession.Create(definition, presentation, source.Headers);
            if (created.IsFailure)
                return Result.Failure<ImportInspection>(created.Error!);

            session = created.Value;

            // Đếm HẾT tệp để thông điệp vượt trần nêu được số dòng thực tế (luồng N4 §4). Đọc theo luồng nên rẻ.
            scan = await ScanRowsAsync(source, session, ct);
        }
        catch (TabularFormatException)
        {
            // Nội dung KHÔNG vào thông điệp: nó là dữ liệu người dùng (07-observability.md §5).
            return Result.Failure<ImportInspection>(InvalidFile(CommonErrors.Format));
        }

        if (scan.RowCount == 0)
            return Result.Failure<ImportInspection>(InvalidFile(CommonErrors.Required));

        if (scan.RowCount > importOptions.MaxRows)
            return Result.Failure<ImportInspection>(ImportErrors.TooManyRows.WithParams(
                ("RowCount", scan.RowCount), ("MaxRows", importOptions.MaxRows)));

        content.Position = 0;
        return new ImportInspection(session, scan);
    }

    // Có thể ném TabularFormatException (tệp hỏng giữa chừng) — chỗ gọi bắt. Dòng trống hoàn toàn đã bị bộ đọc bỏ qua.
    public static async Task<ImportScan> ScanRowsAsync(ITabularSource source, ImportSession session, CancellationToken ct)
    {
        var count = 0;
        var keys = new List<string>();
        var lookupValues = new Dictionary<string, HashSet<string>>(StringComparer.Ordinal);

        await foreach (var row in source.ReadRowsAsync(ct))
        {
            count++;
            keys.Add(session.NaturalKeyOf(row));
            session.CollectLookupValues(row, lookupValues);
        }

        return new ImportScan(count, keys, lookupValues);
    }

    // Khoá của tệp đã có trong dữ liệu — theo lô, MỘT lần cho cả lượt.
    public static async Task<IReadOnlySet<string>> FindExistingKeysAsync(
        IImportDefinition definition, IReadOnlyList<string> keys, CancellationToken ct)
    {
        var existing = new HashSet<string>(StringComparer.Ordinal);

        foreach (var batch in keys.Distinct(StringComparer.Ordinal).Chunk(KeyBatchSize))
            existing.UnionWith(await definition.FindExistingKeysAsync(batch, ct));

        return existing;
    }
}
