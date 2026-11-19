using System.Globalization;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common.Interfaces;
using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Core.Application.Jobs;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Domain.Files;
using MediatR;
using Microsoft.Extensions.Logging;

namespace CoreAndSkill.Core.Application.Import;

// Bộ chạy MỌI loại việc nhập — docs/wiki-core/be/15-import-export.md §3, §4, §6. Việc phụ trách mọi Type
// mà một IImportDefinition đã khai.
//
// CHÍNH SÁCH LỖI: "ghi phần đúng" — dòng đúng được ghi, dòng lỗi vào TỆP DÒNG LỖI (§4.1). Nhập một phần vẫn là
// `succeeded`; việc chỉ `failed` khi tệp không đọc được. Kết quả việc chỉ có bốn con số (totalRows, succeeded, failedCount,
// ignoredColumns) — dòng lỗi nằm ở tệp, không nhúng (ADR-0158 quyết định 11, 12).
//
// MỖI DÒNG là một đơn vị độc lập (ADR-0158 quyết định 1, 2, 38):
//   khoá tự nhiên trùng (với bản ghi đã có — tra THEO LÔ một lần đầu lượt — hay dòng đúng trước đó)? -> bỏ qua (DUPLICATE_ROW)
//   đổi kiểu thành LỆNH TẠO của tài nguyên -> sai? ghi MỌI lỗi theo cột vào tệp dòng lỗi
//   gửi lệnh qua ISender -> đi trọn pipeline (validator, handler, TransactionBehavior: MỖI DÒNG MỘT TRANSACTION, nhật ký,
//   sự kiện) — như một request đơn lẻ; Result thất bại -> ghi lỗi, các dòng khác không bị ảnh hưởng
//   DÒNG LỖI KHÔNG CHIẾM KHOÁ: chỉ dòng đã ghi mới vào seenKeys
//   HUỶ THEO DÕI sau MỌI dòng (đúng cũng vậy): lệnh hỏng giữa chừng để entity trong bộ theo dõi, và bộ theo dõi
//   giữ mọi entity đã đi qua nó nên phình theo số dòng đã xử lý (§6.1).
// Mỗi dòng một lệnh là "lô" cỡ 1: đổi lấy việc một dòng hỏng không thể kéo dòng khác — và bẫy §4.2 không còn chỗ ẩn. Với tệp
// tối đa Core:Import:MaxRows dòng, việc chạy nền chấp nhận được độ trễ đó.
//
// Ngoại lệ KHÔNG lường trước (mất kết nối DB, lỗi trong định nghĩa) KHÔNG bị nuốt ở từng dòng: nó làm
// việc `failed` (JobRunner log + chỉ số + thông báo). Các dòng đã ghi trước đó GIỮ NGUYÊN, và nhập lại
// cùng tệp không nhân đôi nhờ khoá tự nhiên.
internal sealed class ImportJobExecutor(
    IEnumerable<IImportDefinition> definitions,
    ITabularReader reader,
    ITabularWriterFactory writerFactory,
    IFileStorage storage,
    IFileRepository files,
    IImportRowWriter rowWriter,
    IUnitOfWork unitOfWork,
    ISender sender,
    TimeProvider timeProvider,
    ILogger<ImportJobExecutor> logger)
    : IJobExecutor
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private const int ProgressEveryRows = 50;

    public bool Handles(string jobType)
        => definitions.Any(d => string.Equals(d.Type, jobType, StringComparison.Ordinal));

    public async Task<JobOutcome> ExecuteAsync(JobExecutionContext context, CancellationToken ct)
    {
        var definition = definitions.First(d => string.Equals(d.Type, context.JobType, StringComparison.Ordinal));

        // Đầu vào = khoá tệp tạm + phần trình bày đã gửi lúc khởi tạo (ImportJobInput).
        var input = ImportJobInput.Parse(context.Input);
        if (input is null)
            return JobOutcome.Failure(ImportErrors.SourceUnreadable);

        var opened = await storage.OpenTempAsync(input.File, ct);
        if (opened.IsFailure)
            return JobOutcome.Failure(ImportErrors.SourceUnreadable);

        try
        {
            await using var stream = opened.Value;
            return await RunAsync(definition, input, context, stream, ct);
        }
        finally
        {
            // Tệp gốc giữ tới khi việc KẾT THÚC. Xoá hỏng không làm việc hỏng: job bảo trì dọn theo
            // hạn dùng — nhưng để lại dấu vết, vì tệp chứa dữ liệu người dùng nằm lại là điều đáng biết.
            try
            {
                await storage.DeleteTempAsync(input.File, CancellationToken.None);
            }
            catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
            {
                logger.LogWarning("Việc {JobId}: không xoá được tệp tạm — job bảo trì sẽ dọn theo hạn dùng.", context.JobId);
            }
        }
    }

    private async Task<JobOutcome> RunAsync(
        IImportDefinition definition, ImportJobInput input, JobExecutionContext context, Stream stream, CancellationToken ct)
    {
        // Lượt đầu: khớp tiêu đề, đếm dòng, thu khoá và giá trị tra cứu — để tra THEO LÔ, một lần cho cả lượt.
        var prepared = await PrepareAsync(definition, input, stream, ct);
        if (prepared is null)
            return JobOutcome.Failure(ImportErrors.SourceUnreadable);

        var (session, scan) = prepared.Value;
        var existing = await ImportFileScanner.FindExistingKeysAsync(definition, scan.Keys, ct);
        await session.ResolveLookupsAsync(scan.LookupValues, ct);

        stream.Position = 0;
        ITabularSource source;
        try
        {
            source = await reader.OpenAsync(stream, ct);
        }
        catch (TabularFormatException)
        {
            return JobOutcome.Failure(ImportErrors.SourceUnreadable);
        }

        await using var failureFile = new FailureFile(session, writerFactory);
        var succeeded = 0;
        var processed = 0;
        var seenKeys = new HashSet<string>(StringComparer.Ordinal);

        await using (source)
        {
            try
            {
                await foreach (var row in source.ReadRowsAsync(ct))
                {
                    processed++;

                    var errors = await ProcessRowAsync(session, row, existing, seenKeys, ct);
                    if (errors is null)
                        succeeded++;
                    else
                        await failureFile.AddAsync(row, errors, ct);

                    // Sau MỌI dòng — kể cả dòng đúng (§6.1). Không có dòng này thì entity dòng lỗi rò
                    // sang dòng sau (§4.2) và bộ theo dõi phình theo số dòng.
                    rowWriter.DiscardTrackedChanges();

                    if (processed % ProgressEveryRows == 0)
                        await context.ReportProgressAsync(Percent(processed, scan.RowCount));
                }
            }
            catch (TabularFormatException)
            {
                // Tệp hỏng GIỮA CHỪNG (đếm được lúc đầu nhưng đọc lại hỏng): các dòng đã ghi giữ nguyên,
                // việc `failed` để người dùng biết tệp không đọc trọn được.
                logger.LogWarning("Việc {JobId}: tệp không đọc trọn được sau {Rows} dòng.", context.JobId, processed);
                return JobOutcome.Failure(ImportErrors.SourceUnreadable);
            }
        }

        Guid? resultFileId = null;
        if (failureFile.Count > 0)
            resultFileId = await SaveFailureFileAsync(definition, context.JobId, failureFile, ct);

        var resultJson = JsonSerializer.Serialize(new
        {
            totalRows = scan.RowCount,
            succeeded,
            failedCount = failureFile.Count,
            ignoredColumns = session.IgnoredColumns,
        }, JsonOptions);

        return JobOutcome.Success(resultJson, resultFileId);
    }

    // null khi tệp không đọc được, hay tiêu đề / phần trình bày không còn khớp (đã kiểm lúc khởi tạo — tệp tạm không đổi, nên tới
    // đây là bất thường) — việc `failed`.
    private async Task<(ImportSession Session, ImportScan Scan)?> PrepareAsync(
        IImportDefinition definition, ImportJobInput input, Stream stream, CancellationToken ct)
    {
        try
        {
            await using var source = await reader.OpenAsync(stream, ct);

            var created = ImportSession.Create(definition, input.Presentation, source.Headers);
            if (created.IsFailure)
                return null;

            return (created.Value, await ImportFileScanner.ScanRowsAsync(source, created.Value, ct));
        }
        catch (TabularFormatException)
        {
            return null;
        }
    }

    // null = dòng thành công: lệnh tạo đã chạy xong và commit (TransactionBehavior của chính nó). Ngược lại: MỌI lỗi của dòng, mỗi
    // lỗi một câu *nhãn cột: câu* — cho cột lỗi của tệp dòng lỗi.
    private async Task<IReadOnlyList<string>?> ProcessRowAsync(
        ImportSession session,
        TabularRow row,
        IReadOnlySet<string> existing,
        HashSet<string> seenKeys,
        CancellationToken ct)
    {
        var key = session.NaturalKeyOf(row);
        if (seenKeys.Contains(key) || existing.Contains(key))
            return [Sentence(session, ImportRowIssue.Of(null, ImportErrors.DuplicateRow))];

        // Mọi lỗi đổi kiểu và tra cứu của dòng — không dừng ở lỗi đầu.
        var plan = session.Plan(row);
        if (plan.Command is null)
            return plan.Issues.Select(i => Sentence(session, i)).ToList();

        // Cả pipeline của lệnh tạo — validator, handler, transaction, nhật ký — như một request đơn lẻ.
        var response = await sender.Send(plan.Command, ct);
        if (response is not IResult result)
            throw new InvalidOperationException(
                $"Lệnh nhập '{plan.Command.GetType().Name}' không trả Result — chỉ lệnh ICommand mới là đích hợp lệ.");

        if (result.IsFailure)
            return ErrorsOf(session, result.Error!);

        // Chỉ dòng ĐÃ GHI giữ khoá: dòng lỗi không chiếm khoá của một dòng sửa lại đứng sau (ADR-0158 quyết định 38).
        seenKeys.Add(key);
        return null;
    }

    // Lệnh trả lỗi. Validator trả MỌI lỗi theo thuộc tính — quy về cột; luật của handler chỉ có MỘT lỗi, mang chính câu của nó.
    private static IReadOnlyList<string> ErrorsOf(ImportSession session, Error error)
        => error.FieldErrors.Count > 0
            ? ImportRowIssues.Of(error, session.Shape).Select(i => Sentence(session, i)).ToList()
            : [MessageTemplateRenderer.Render(error.MessageTemplate, error.Params)];

    // *nhãn cột: câu*; lỗi thuộc cả dòng thì chỉ câu. Câu dựng từ khuôn thông điệp của mã lỗi ở BE — ngôn ngữ của khuôn đó, không
    // theo ngôn ngữ giao diện (ADR-0158 quyết định 43).
    private static string Sentence(ImportSession session, ImportRowIssue issue)
    {
        var message = ImportRowIssues.MessageOf(issue);
        return issue.Field is null ? message : $"{session.LabelOf(issue.Field)}: {message}";
    }

    // Tệp dòng lỗi — luôn `.xlsx`, gắn việc (owner core.job) nên quyền tải là quyền của người khởi tạo việc.
    private async Task<Guid> SaveFailureFileAsync(IImportDefinition definition, Guid jobId, FailureFile failureFile, CancellationToken ct)
    {
        await failureFile.CompleteAsync(ct);
        var buffer = failureFile.Content;
        buffer.Position = 0;

        var fileName = string.Create(
            CultureInfo.InvariantCulture,
            $"{definition.FileNamePrefix}-dong-loi-{timeProvider.GetUtcNow():yyyyMMdd'T'HHmmss'Z'}.xlsx");
        var key = await storage.SaveAsync(buffer, CoreFilePurposes.JobResult, ".xlsx", ct);

        var file = StoredFile.Create(
            fileName, FileContentDetector.Xlsx, buffer.Length, key, CoreFilePurposes.JobResult).Value;
        file.AttachTo(CoreFilePurposes.JobOwnerTable, jobId);

        await files.AddAsync(file, ct);
        // Lưu NGAY: khoá ngoại job.result_file_id đòi bản ghi tệp có trước khi việc ghi trạng thái cuối.
        await unitOfWork.SaveChangesAsync(ct);
        rowWriter.DiscardTrackedChanges();

        return file.Id;
    }

    private static int Percent(int processed, int total)
        => total <= 0 ? 0 : Math.Min(99, (int)(processed * 100L / total));

    // Tệp dòng lỗi dựng DẦN trong bộ đệm khi gặp dòng lỗi đầu tiên (không có lỗi thì không có tệp): đúng các cột của tệp mẫu —
    // nhãn của phần trình bày, cùng thứ tự, cột `text` và cột tra cứu định dạng văn bản — rồi cột lỗi. Giá trị là chuỗi gốc người dùng
    // đã gửi. Mọi ô ghi kiểu văn bản nên không giá trị nào thành công thức ở máy người tải (wiki 15 §5.4). Không cột số dòng: người
    // dùng sửa ngay trên tệp, thứ tự dòng giữ như tệp gốc.
    private sealed class FailureFile(ImportSession session, ITabularWriterFactory writerFactory) : IAsyncDisposable
    {
        private ITabularWriter? _writer;

        public MemoryStream Content { get; } = new();

        public int Count { get; private set; }

        public async Task AddAsync(TabularRow row, IReadOnlyList<string> errors, CancellationToken ct)
        {
            _writer ??= await CreateWriterAsync(ct);

            var cells = new List<string?>(session.Shape.Fields.Count + 1);
            cells.AddRange(session.Shape.Fields.Select(f => session.Raw(row, f.Key)));
            cells.Add(string.Join("; ", errors));

            await _writer.WriteRowAsync(cells, ct);
            Count++;
        }

        // Đóng tệp: CompleteAsync đóng sheet, nhưng thư mục trung tâm của tệp nén chỉ được ghi khi DISPOSE bộ ghi — nên hai bước liền nhau,
        // rồi mới đọc Content.
        public async Task CompleteAsync(CancellationToken ct)
        {
            if (_writer is null)
                return;

            await _writer.CompleteAsync(ct);
            await _writer.DisposeAsync();
            _writer = null;
        }

        public async ValueTask DisposeAsync()
        {
            if (_writer is not null)
                await _writer.DisposeAsync();

            await Content.DisposeAsync();
        }

        private async Task<ITabularWriter> CreateWriterAsync(CancellationToken ct)
        {
            var fields = session.Shape.Fields;
            var headers = fields.Select(f => session.LabelOf(f.Key)).Append(session.Presentation.ErrorColumnLabel).ToList();
            var formats = fields
                .Select(f => f.Kind is ImportFieldKind.Text or ImportFieldKind.Lookup ? TabularColumnFormat.Text : TabularColumnFormat.General)
                .Append(TabularColumnFormat.Text)
                .ToList();

            return await writerFactory.CreateAsync(TabularFormat.Xlsx, Content, headers, formats, ct);
        }
    }
}
