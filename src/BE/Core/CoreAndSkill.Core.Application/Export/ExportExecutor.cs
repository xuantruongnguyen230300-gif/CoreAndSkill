using System.Globalization;
using System.Text.Json;
using CoreAndSkill.Core.Application.Audit;
using CoreAndSkill.Core.Application.Configuration;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Core.Domain.Common;
using Microsoft.Extensions.Options;

namespace CoreAndSkill.Core.Application.Export;

// Phần xuất DÙNG CHUNG của mọi tài nguyên — ADR-0158 quyết định 17, docs/contracts/exports.md §1, wiki 15 §5. Ba thứ đi cùng nhau và không tách:
//   1. ĐẾM TRƯỚC khi dựng tệp — vượt trần Core:Export:MaxRows thì lỗi NGAY (CORE.EXPORT.TOO_MANY_ROWS), không tiêu tài nguyên cho việc chắc chắn hỏng.
//      Xuất theo dòng đã chọn mà không dòng nào khớp: CORE.EXPORT.NO_SELECTED_ROWS, không tệp, không dòng nhật ký.
//   2. GHI NHẬT KÝ KIỂM TOÁN trong giao dịch của lệnh, TRƯỚC khi byte đầu tiên ra luồng (ADR-0066): ai xuất, bộ lọc nào, cột nào, bao nhiêu dòng.
//   3. Dựng ExportFile: tên tệp, kiểu nội dung, hàm ghi đọc theo luồng — việc ghi chạy SAU commit, ở lớp kết quả của Core.Web. Chống chèn công
//      thức (wiki 15 §5.4) do bộ ghi lo.
//
// Tài nguyên chỉ khai: bảng cột (ExportDefinition), bộ lọc nhìn thấy được trong dòng nhật ký, và hai hàm đếm / đọc theo luồng dựng từ CÙNG bộ lọc
// với danh sách — nếu không, tệp xuất không khớp thứ người dùng đang nhìn. Lệnh xuất phải là ICommand<ExportFile> để TransactionBehavior bọc.
//
// Lớp thường, không giữ trạng thái; DI đăng ký Scoped; handler xuất nào — của Core hay của module — cũng nhận nó qua constructor.
public sealed class ExportExecutor(
    ITabularWriterFactory writerFactory,
    IAuditTrail auditTrail,
    IOptions<CoreExportOptions> exportOptions,
    TimeProvider timeProvider)
{
    private static readonly JsonSerializerOptions AuditJson = new(JsonSerializerDefaults.Web);

    // auditFilter: các cặp (khoá camelCase, giá trị) mô tả thứ ĐÃ CHỌN — bộ lọc, sắp xếp, hay danh sách id đã gửi ở chỗ của bộ lọc. Không nhét
    // nguyên đối tượng đầu vào, không dữ liệu của người bị xuất (luật S13). `format`, `columns` (các cột đã ghi, theo thứ tự tệp — ADR-0135
    // quyết định 4), `rowCount` do khung thêm.
    public async Task<Result<ExportFile>> ExecuteAsync<TItem>(
        ExportDefinition<TItem> definition,
        ExportRequest request,
        IReadOnlyList<KeyValuePair<string, object?>> auditFilter,
        Func<CancellationToken, Task<int>> countAsync,
        Func<int, CancellationToken, IAsyncEnumerable<TItem>> streamAsync,
        CancellationToken ct)
    {
        ArgumentNullException.ThrowIfNull(definition);
        ArgumentNullException.ThrowIfNull(request);

        // Lưới an toàn sau validator của tài nguyên: khoá cột lạ / lặp là 400 cùng hình dạng với lỗi validator, không phải 500.
        if (!ExportRuleBuilderExtensions.IsValidSelection(request.Columns, definition.ColumnKeys))
            return Result.Failure<ExportFile>(ExportErrors.InvalidColumns());

        var columns = definition.Resolve(request.Columns);

        // Theo id: rowCount là số bản ghi TÌM THẤY trong các id đã gửi — id không có, đã xoá, đơn vị khác bị bỏ qua. Không id nào khớp thì lỗi.
        var maxRows = exportOptions.Value.MaxRows;
        var rowCount = await countAsync(ct);
        if (request.BySelection && rowCount == 0)
            return Result.Failure<ExportFile>(ExportErrors.NoSelectedRows);

        if (rowCount > maxRows)
            return Result.Failure<ExportFile>(ExportErrors.TooManyRows.WithParams(("RowCount", rowCount), ("MaxRows", maxRows)));

        var audit = new Dictionary<string, object?> { ["format"] = request.Format };
        foreach (var (name, value) in auditFilter)
            audit[name] = value;
        audit["columns"] = columns.Select(c => c.Key).ToArray();
        audit["rowCount"] = rowCount;

        auditTrail.Record(new AuditEntry(
            definition.AuditAction,
            TargetType: definition.AuditTargetType,
            TargetId: "export",
            AfterValueJson: JsonSerializer.Serialize(audit, AuditJson)));

        var format = request.Format == ExportFormats.Xlsx ? TabularFormat.Xlsx : TabularFormat.Csv;
        var headers = columns.Select(c => c.Header).ToArray();
        var selectors = columns.Select(c => c.Value).ToArray();
        TabularColumnFormat[]? columnFormats = columns.Any(c => c.Format != TabularColumnFormat.General)
            ? [.. columns.Select(c => c.Format)]
            : null;

        var fileName = string.Create(
            CultureInfo.InvariantCulture,
            $"{definition.FileNamePrefix}-{timeProvider.GetUtcNow():yyyyMMdd'T'HHmmss'Z'}.{request.Format}");

        return new ExportFile(fileName, ExportFormats.ContentType(request.Format), async (output, token) =>
        {
            await using var writer = await writerFactory.CreateAsync(format, output, headers, columnFormats, token);

            // Đọc theo lô, ghi từng dòng — không nạp toàn bộ kết quả rồi mới ghi. Chặn cứng ở maxRows kể cả khi dữ liệu tăng giữa lúc đếm
            // và lúc ghi.
            await foreach (var item in streamAsync(maxRows, token))
            {
                await writer.WriteRowAsync([.. selectors.Select(select => select(item))], token);
            }

            await writer.CompleteAsync(token);
        });
    }
}

// Phần lệnh xuất mà khung cần: định dạng, cột đã chọn (null / rỗng = đủ cột mặc định), và có xuất theo id không (`ids` — ADR-0154 quyết định 10).
public sealed record ExportRequest(string Format, IReadOnlyList<string>? Columns, bool BySelection = false);
