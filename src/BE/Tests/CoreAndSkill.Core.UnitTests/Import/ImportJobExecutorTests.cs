using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Application.Jobs;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.UnitTests.Support;
using Microsoft.Extensions.Logging.Abstractions;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.UnitTests.Import;

// docs/wiki-core/be/15-import-export.md §4 (lỗi từng dòng), §4.2 (rò entity chưa lưu từ dòng lỗi sang dòng
// sau), §6.1; ADR-0158 quyết định 1, 2, 8, 11, 12, 36, 38, 43. Nghiệm thu B4 mục 4: "Nhập một tệp có một dòng sai ở giữa -> các
// dòng hợp lệ khác không bị dở dang".
//
// Thứ test này KHÔNG chứng minh: dòng lỗi thật sự không có trong DB. Đó là việc của integration test trên PostgreSQL thật (luật
// T8) — ImportJobDatabaseTests.MiddleErrorRow_IsNotInTheDatabase_AndTheRowsAroundItAre. Ở đây chứng minh CƠ CHẾ: mỗi dòng đi
// qua ĐÚNG lệnh tạo (ISender), bộ chạy HUỶ THEO DÕI sau mỗi dòng, dòng lỗi không chiếm khoá, và dòng lỗi vào TỆP DÒNG LỖI.
public class ImportJobExecutorTests
{
    private const string TempKey = "_tmp/0123456789abcdef0123456789abcdef";

    private static readonly string[] FailureHeaders = ["email", "name", "birthDate", "gender", "active", "className", "errors"];

    private readonly ScriptedImportDefinition _definition = new();
    private readonly RecordingRowWriter _rowWriter = new();
    private readonly ScriptedSender _sender;
    private readonly InMemoryFileStorage _storage = new();
    private readonly InMemoryFileRepository _files = new();
    private readonly PassThroughUnitOfWork _uow = new();
    private readonly CapturingWriterFactory _writerFactory = new();
    private readonly List<int> _progress = [];

    public ImportJobExecutorTests()
    {
        _sender = new ScriptedSender(_rowWriter);
        _storage.Temp[TempKey] = [1, 2, 3];
    }

    private ImportJobExecutor Executor(ITabularReader reader, MediatR.ISender? sender = null)
        => new(
            [_definition], reader, _writerFactory, _storage, _files, _rowWriter, _uow, sender ?? _sender,
            new FixedTimeProvider(new DateTimeOffset(2026, 11, 17, 8, 30, 0, TimeSpan.Zero)),
            NullLogger<ImportJobExecutor>.Instance);

    private static FakeTabularReader Rows(params (int Line, string Email)[] rows)
        => new(["Email", "Name"], rows.Select(r => FakeTabularReader.Row(r.Line, ("Email", r.Email), ("Name", "x"))));

    // Đầu vào của việc: khoá tệp tạm + phần trình bày đã gửi lúc khởi tạo.
    private static string Input(ImportPresentation? presentation = null)
        => new ImportJobInput(TempKey, presentation).Serialize();

    private JobExecutionContext Context(string? input = null, string type = "x.import")
        => new(Guid.NewGuid(), type, input ?? Input(), p =>
        {
            _progress.Add(p);
            return Task.CompletedTask;
        });

    private static JsonElement ParseResult(JobOutcome outcome) => JsonDocument.Parse(outcome.ResultJson!).RootElement;

    private static Error Failing(string code, string template = "Sai {X}", ErrorType type = ErrorType.BusinessRule)
        => new(code, template, type);

    // Dòng dữ liệu thứ n (từ 1) của tệp dòng lỗi — Rows[0] là dòng tiêu đề.
    private IReadOnlyList<string?> FailureRow(int n) => _writerFactory.Rows[n];

    [Fact]
    public void Handles_EveryTypeADefinitionDeclared_AndNothingElse()
    {
        var executor = Executor(Rows());

        executor.Handles("x.import").ShouldBeTrue();
        executor.Handles("loai.la").ShouldBeFalse();
    }

    [Fact]
    public async Task Execute_AllRowsValid_SendsOneCreateCommandPerRow_ResultHasOnlyTheFourNumbers_AndNoFailureFile()
    {
        var outcome = await Executor(Rows((2, "a@vd.vn"), (3, "b@vd.vn"), (4, "c@vd.vn"))).ExecuteAsync(Context(), default);

        outcome.IsSuccess.ShouldBeTrue();
        var result = ParseResult(outcome);
        result.EnumerateObject().Select(p => p.Name).ShouldBe(["totalRows", "succeeded", "failedCount", "ignoredColumns"],
            "kết quả không nhúng danh sách dòng lỗi (ADR-0158 quyết định 12)");
        result.GetProperty("totalRows").GetInt32().ShouldBe(3);
        result.GetProperty("succeeded").GetInt32().ShouldBe(3);
        result.GetProperty("failedCount").GetInt32().ShouldBe(0);
        result.GetProperty("ignoredColumns").GetArrayLength().ShouldBe(0);
        outcome.ResultFileId.ShouldBeNull("không có dòng lỗi thì không có tệp dòng lỗi");
        _writerFactory.Rows.ShouldBeEmpty("bộ ghi không được dựng khi không có dòng lỗi");
        _sender.Sent.Select(c => c.Email).ShouldBe(["a@vd.vn", "b@vd.vn", "c@vd.vn"], "đúng thứ tự tệp");
    }

    [Fact]
    public async Task Execute_ARowInTheMiddleFailsToConvert_NeverReachesTheSender_AndDoesNotDragTheNextRow()
    {
        // Bẫy §4.2: dòng 3 (giữa) sai ở ô ngày; nó không được ghi cùng dòng 4.
        var reader = new FakeTabularReader(
            ["Email", "BirthDate"],
            [
                FakeTabularReader.Row(2, ("Email", "a@vd.vn"), ("BirthDate", "2020-01-01")),
                FakeTabularReader.Row(3, ("Email", "sai@vd.vn"), ("BirthDate", "khong-phai-ngay")),
                FakeTabularReader.Row(4, ("Email", "c@vd.vn"), ("BirthDate", null)),
            ]);

        var outcome = await Executor(reader).ExecuteAsync(Context(), default);

        // Dòng 2: gửi + huỷ. Dòng 3: KHÔNG gửi, nhưng huỷ. Dòng 4: gửi + huỷ. Cuối cùng còn một huỷ nữa của việc lưu tệp dòng lỗi.
        _rowWriter.Calls.ShouldBe(["send:a@vd.vn", "discard", "discard", "send:c@vd.vn", "discard", "discard"]);

        var result = ParseResult(outcome);
        result.GetProperty("totalRows").GetInt32().ShouldBe(3);
        result.GetProperty("succeeded").GetInt32().ShouldBe(2, "các dòng hợp lệ khác không bị dở dang");
        result.GetProperty("failedCount").GetInt32().ShouldBe(1);
        _writerFactory.Rows.Count.ShouldBe(2, "dòng tiêu đề và đúng một dòng lỗi");
        FailureRow(1).ShouldBe(["sai@vd.vn", null, "khong-phai-ngay", null, null, null, "birthDate: Không đúng định dạng."]);
    }

    [Fact]
    public async Task Execute_TheCommandFails_ItsOwnSentenceIsTheOnlyError_AndTheNextRowStillRuns()
    {
        _sender.Failures["b@vd.vn"] = Failing("CORE.ROLE.NAME_DUPLICATE", "Tên '{Name}' đã được dùng.", ErrorType.Conflict)
            .WithParams(("Name", "b@vd.vn"));

        var outcome = await Executor(Rows((2, "a@vd.vn"), (3, "b@vd.vn"), (4, "c@vd.vn"))).ExecuteAsync(Context(), default);

        _sender.Sent.Select(c => c.Email).ShouldBe(["a@vd.vn", "b@vd.vn", "c@vd.vn"]);
        _rowWriter.Calls.ShouldBe(
            ["send:a@vd.vn", "discard", "send:b@vd.vn", "discard", "send:c@vd.vn", "discard", "discard"],
            "huỷ theo dõi sau MỖI dòng, kể cả dòng lệnh trả lỗi");

        ParseResult(outcome).GetProperty("succeeded").GetInt32().ShouldBe(2);
        FailureRow(1)[^1].ShouldBe("Tên 'b@vd.vn' đã được dùng.", "luật của handler chỉ cho lỗi đầu, không nhãn cột");
    }

    [Fact]
    public async Task Execute_AValidationFailureOfTheCommand_ListsEveryErrorOfTheRow_LabelledByTheColumnThatFeedsTheProperty()
    {
        var validation = CommonErrors.ValidationFailed.WithFieldErrors(new Dictionary<string, IReadOnlyList<FieldError>>
        {
            ["Name"] = [new FieldError(CommonErrors.MaxLength.Code, new Dictionary<string, string> { ["MaxLength"] = "5" })],
            ["Email"] = [new FieldError(CommonErrors.Format.Code, new Dictionary<string, string>())],
        });
        _sender.Failures["a@vd.vn"] = validation;
        var presentation = new ImportPresentation(new Dictionary<string, string> { ["name"] = "Họ tên" }, null, null);

        await Executor(Rows((2, "a@vd.vn"))).ExecuteAsync(Context(Input(presentation)), default);

        FailureRow(1)[^1].ShouldBe("Họ tên: Tối đa 5 ký tự.; email: Không đúng định dạng.", "mọi lỗi, *nhãn cột: câu*, nối bằng `; `");
    }

    [Fact]
    public async Task Execute_ARowWithSeveralConversionProblems_ListsThemAll_NotOnlyTheFirst()
    {
        var reader = new FakeTabularReader(
            ["Email", "BirthDate", "Gender"],
            [FakeTabularReader.Row(2, ("Email", null), ("BirthDate", "sai"), ("Gender", "khac"))]);

        await Executor(reader).ExecuteAsync(Context(), default);

        FailureRow(1)[^1].ShouldBe(
            "email: Trường này bắt buộc.; birthDate: Không đúng định dạng.; gender: Không đúng định dạng.");
    }

    [Fact]
    public async Task Execute_TheFailureFile_KeepsTheOriginalValues_InFileOrder_WithoutARowNumberColumn()
    {
        var reader = new FakeTabularReader(
            ["Email", "Name", "Khối"],
            [
                FakeTabularReader.Row(2, ("Email", "ok@vd.vn"), ("Name", "an"), ("Khối", "10")),
                FakeTabularReader.Row(5, ("Email", null), ("Name", "binh"), ("Khối", "11")),
                FakeTabularReader.Row(9, ("Email", null), ("Name", "chi"), ("Khối", "12")),
            ]);

        await Executor(reader).ExecuteAsync(Context(), default);

        _writerFactory.Rows[0].ShouldBe(FailureHeaders, "đúng các cột của tệp mẫu rồi cột lỗi — không cột số dòng, không cột lạ");
        FailureRow(1).Take(2).ShouldBe([null, "binh"]);
        FailureRow(2).Take(2).ShouldBe([null, "chi"]);
    }

    [Fact]
    public async Task Execute_ADuplicateRow_IsInTheFailureFile_WithTheDuplicateSentence()
    {
        _definition.ExistingKeys.Add("b@vd.vn");

        var outcome = await Executor(Rows((2, "a@vd.vn"), (3, "b@vd.vn"), (4, "a@vd.vn"))).ExecuteAsync(Context(), default);

        _sender.Sent.Select(c => c.Email).ShouldBe(["a@vd.vn"], "dòng trùng KHÔNG được gửi nên không thể ghi đè");
        ParseResult(outcome).GetProperty("failedCount").GetInt32().ShouldBe(2, "gồm dòng trùng");
        FailureRow(1)[0].ShouldBe("b@vd.vn");
        FailureRow(1)[^1].ShouldBe(ImportErrors.DuplicateRow.MessageTemplate);
        FailureRow(2)[0].ShouldBe("a@vd.vn");
    }

    [Fact]
    public async Task Execute_TheFailureFile_IsAnXlsxOwnedByTheJob_NamedAfterThePrefixAndTheTime_AndSavedBeforeFinishing()
    {
        var reader = new FakeTabularReader(["Email"], [FakeTabularReader.Row(2, ("Email", null))]);
        var context = Context();

        var outcome = await Executor(reader).ExecuteAsync(context, default);

        var fileId = outcome.ResultFileId.ShouldNotBeNull();
        var file = _files.Files[fileId];
        file.OriginalName.ShouldBe("x-dong-loi-20261117T083000Z.xlsx");
        file.OwnerTable.ShouldBe("core.job");
        file.OwnerId.ShouldBe(context.JobId);
        file.Purpose.ShouldBe(CoreFilePurposes.JobResult);
        file.ContentType.ShouldBe(FileContentDetector.Xlsx);
        file.SizeBytes.ShouldBeGreaterThanOrEqualTo(0);
        _storage.Files.ContainsKey(file.StorageKey).ShouldBeTrue();
        file.StorageKey.ShouldEndWith(".xlsx");

        // Bản ghi tệp được LƯU ngay (khoá ngoại job.result_file_id đòi nó có trước khi ghi trạng thái cuối).
        _uow.Saves.ShouldBe(1);

        _writerFactory.Format.ShouldBe(TabularFormat.Xlsx, "luôn .xlsx, bất kể tệp nhập là gì");
        _writerFactory.Completed.ShouldBeTrue();
        _writerFactory.ColumnFormats.ShouldBe(
        [
            TabularColumnFormat.Text, TabularColumnFormat.Text, TabularColumnFormat.General, TabularColumnFormat.General,
            TabularColumnFormat.General, TabularColumnFormat.Text, TabularColumnFormat.Text,
        ], "cột chữ và cột tra cứu định dạng văn bản như tệp mẫu; cột lỗi cũng là văn bản");
    }

    [Fact]
    public async Task Execute_TheHeadersOfTheFailureFile_AreTheLabelsOfThePresentation_AndTheErrorColumnLabelIsOneOfItsKeys()
    {
        var presentation = new ImportPresentation(
            new Dictionary<string, string> { ["email"] = "Địa chỉ thư", ["className"] = "Lớp" }, null, null, ErrorColumn: "Lỗi");
        var reader = new FakeTabularReader(["Địa chỉ thư"], [FakeTabularReader.Row(2, ("Địa chỉ thư", null))]);

        await Executor(reader).ExecuteAsync(Context(Input(presentation)), default);

        _writerFactory.Rows[0].ShouldBe(["Địa chỉ thư", "name", "birthDate", "gender", "active", "Lớp", "Lỗi"]);
        FailureRow(1)[^1].ShouldBe("Địa chỉ thư: Trường này bắt buộc.");
    }

    [Fact]
    public async Task Execute_TheErrorColumnOfAFailureFileThatIsImportedAgain_IsIgnoredSilently_ByLabelAndByKey()
    {
        var presentation = new ImportPresentation(null, null, null, ErrorColumn: "Lỗi");
        var reader = new FakeTabularReader(
            ["Email", "Lỗi", "errors", "Khối"], [FakeTabularReader.Row(2, ("Email", "a@vd.vn"), ("Lỗi", "x"), ("errors", "y"), ("Khối", "10"))]);

        var outcome = await Executor(reader).ExecuteAsync(Context(Input(presentation)), default);

        outcome.IsSuccess.ShouldBeTrue();
        ParseResult(outcome).GetProperty("ignoredColumns").EnumerateArray().Select(c => c.GetString()).ShouldBe(["Khối"],
            "cột lỗi không vào ignoredColumns; cột lạ khác thì có");
        _sender.Sent.ShouldHaveSingleItem();
    }

    [Fact]
    public async Task Execute_TheRowNumberIsTheFileLine_EvenWhenBlankLinesAreSkippedByTheReader_SoTheFileKeepsTheFileOrder()
    {
        var reader = new FakeTabularReader(
            ["Email"], [FakeTabularReader.Row(2, ("Email", "a@vd.vn")), FakeTabularReader.Row(9, ("Email", null))]);

        var outcome = await Executor(reader).ExecuteAsync(Context(), default);

        ParseResult(outcome).GetProperty("totalRows").GetInt32().ShouldBe(2);
        ParseResult(outcome).GetProperty("failedCount").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task Execute_DiscardsAfterEveryRow_EvenTheValidOnes_SoTheTrackerDoesNotGrowWithTheRowCount()
    {
        await Executor(Rows((2, "a@vd.vn"), (3, "b@vd.vn"), (4, "c@vd.vn"))).ExecuteAsync(Context(), default);

        _rowWriter.Calls.Count(c => c == "discard").ShouldBe(3);
    }

    [Fact]
    public async Task Execute_ABlankOptionalCell_ReachesTheCommandAsNull_SoTheHandlerFillsTheDefaultLikeTheForm()
    {
        var reader = new FakeTabularReader(
            ["Email", "Name", "BirthDate", "Gender"],
            [FakeTabularReader.Row(2, ("Email", "a@vd.vn"), ("Name", null), ("BirthDate", null), ("Gender", null))]);

        await Executor(reader).ExecuteAsync(Context(), default);

        var command = _sender.Sent.ShouldHaveSingleItem();
        command.Name.ShouldBeNull();
        command.BirthDate.ShouldBeNull();
        command.Gender.ShouldBeNull();
        command.Note.ShouldBe(string.Empty, "thuộc tính loại trừ nhận giá trị mặc định của tham số");
    }

    [Fact]
    public async Task Execute_TheExistingKeysAreLookedUpInBatches_NotOnePerRow()
    {
        var rows = Enumerable.Range(2, 120).Select(n => (n, $"u{n}@vd.vn")).ToArray();

        await Executor(Rows(rows)).ExecuteAsync(Context(), default);

        _definition.KeyLookups.ShouldBe([120], "một lời gọi cho cả tệp, không 120 lời gọi");
    }

    [Fact]
    public async Task Execute_TheLookupColumn_IsResolvedOnceForTheWholeFile_AndTheIdReachesTheCommand()
    {
        var lop10A = Guid.NewGuid();
        _definition.Classes["10A"] = lop10A;
        var reader = new FakeTabularReader(
            ["Email", "className"],
            [
                FakeTabularReader.Row(2, ("Email", "a@vd.vn"), ("className", "10A")),
                FakeTabularReader.Row(3, ("Email", "b@vd.vn"), ("className", "10a")),
                FakeTabularReader.Row(4, ("Email", "c@vd.vn"), ("className", "khong-co")),
            ]);

        await Executor(reader).ExecuteAsync(Context(), default);

        _definition.ClassLookups.ShouldHaveSingleItem().Order().ToArray().ShouldBe(["10A", "khong-co"]); // một lời gọi, giá trị khác nhau
        _sender.Sent.Select(c => c.ClassId).ShouldBe([lop10A, lop10A]);
        FailureRow(1)[^1].ShouldBe($"className: {ScriptedImportDefinition.ClassNotFound.MessageTemplate}");
        FailureRow(1)[5].ShouldBe("khong-co", "giá trị gốc của cột tra cứu");
    }

    [Fact]
    public async Task Execute_ADuplicateOfAnEarlierRowInTheSameFile_IsSkipped()
    {
        var outcome = await Executor(Rows((2, "a@vd.vn"), (3, "a@vd.vn"))).ExecuteAsync(Context(), default);

        _sender.Sent.Select(c => c.Email).ShouldBe(["a@vd.vn"]);
        var result = ParseResult(outcome);
        result.GetProperty("succeeded").GetInt32().ShouldBe(1);
        result.GetProperty("failedCount").GetInt32().ShouldBe(1);
    }

    // ADR-0158 quyết định 38: dòng lỗi KHÔNG chiếm khoá — ở cả hai chỗ một dòng có thể lỗi: đổi kiểu, và lệnh.
    [Fact]
    public async Task Execute_ARowThatFailedToConvert_DoesNotReserveItsKey_ForALaterCorrectedRow()
    {
        var reader = new FakeTabularReader(
            ["Email", "BirthDate"],
            [
                FakeTabularReader.Row(2, ("Email", "a@vd.vn"), ("BirthDate", "sai")),
                FakeTabularReader.Row(3, ("Email", "a@vd.vn"), ("BirthDate", "2020-02-02")),
            ]);

        var outcome = await Executor(reader).ExecuteAsync(Context(), default);

        _sender.Sent.Select(c => c.Email).ShouldBe(["a@vd.vn"], "dòng 3 được nhập");
        ParseResult(outcome).GetProperty("succeeded").GetInt32().ShouldBe(1);
        ParseResult(outcome).GetProperty("failedCount").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task Execute_ARowWhoseCommandFailed_DoesNotReserveItsKey_ForALaterCorrectedRow()
    {
        _sender.Failures["a@vd.vn"] = Failing("A.B.C");

        // Lệnh của `a@vd.vn` hỏng đúng LẦN ĐẦU, lần sau thành công.
        var sender = new OneShotFailureSender(_sender, "a@vd.vn");
        var outcome = await Executor(Rows((2, "a@vd.vn"), (3, "a@vd.vn")), sender).ExecuteAsync(Context(), default);

        _sender.Sent.Select(c => c.Email).ShouldBe(["a@vd.vn", "a@vd.vn"]);
        ParseResult(outcome).GetProperty("succeeded").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task Execute_ReRunningTheSameFile_DoesNotDuplicate_BecauseEveryKeyNowExists()
    {
        await Executor(Rows((2, "a@vd.vn"), (3, "b@vd.vn"))).ExecuteAsync(Context(), default);
        // Giả lập DB sau lần 1.
        _definition.ExistingKeys.UnionWith(["a@vd.vn", "b@vd.vn"]);
        _storage.Temp[TempKey] = [1, 2, 3];
        _sender.Sent.Clear();

        var second = await Executor(Rows((2, "a@vd.vn"), (3, "b@vd.vn"))).ExecuteAsync(Context(), default);

        _sender.Sent.ShouldBeEmpty();
        var result = ParseResult(second);
        result.GetProperty("succeeded").GetInt32().ShouldBe(0);
        result.GetProperty("failedCount").GetInt32().ShouldBe(2);
    }

    [Fact]
    public async Task Execute_AColumnThatIsNotAField_IsReportedInIgnoredColumns_NotAnError_AndItsValueGoesNowhere()
    {
        var reader = new FakeTabularReader(
            ["Email", "Khối", "Ngày tạo"],
            [FakeTabularReader.Row(2, ("Email", "a@vd.vn"), ("Khối", "10"), ("Ngày tạo", "2026-01-01"))]);

        var outcome = await Executor(reader).ExecuteAsync(Context(), default);

        outcome.IsSuccess.ShouldBeTrue();
        var result = ParseResult(outcome);
        result.GetProperty("ignoredColumns").EnumerateArray().Select(c => c.GetString()).ShouldBe(["Khối", "Ngày tạo"]);
        result.GetProperty("succeeded").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task Execute_TheHeadersMatchByTheLabelsOfThePresentationTheJobWasStartedWith()
    {
        var presentation = new ImportPresentation(
            new Dictionary<string, string> { ["email"] = "Địa chỉ thư", ["gender"] = "Giới tính" },
            new Dictionary<string, IReadOnlyDictionary<string, string>>
            {
                ["gender"] = new Dictionary<string, string> { ["male"] = "Nam", ["female"] = "Nữ" },
            },
            DateFormat: "dd/MM/yyyy");
        var reader = new FakeTabularReader(
            ["Địa chỉ thư", "Giới tính", "BirthDate"],
            [FakeTabularReader.Row(2, ("Địa chỉ thư", "a@vd.vn"), ("Giới tính", "NỮ"), ("BirthDate", "17/11/2026"))]);

        var outcome = await Executor(reader).ExecuteAsync(Context(Input(presentation)), default);

        outcome.IsSuccess.ShouldBeTrue();
        var command = _sender.Sent.ShouldHaveSingleItem();
        command.Email.ShouldBe("a@vd.vn");
        command.Gender.ShouldBe(ScriptedGender.Female, "nhãn `NỮ` khớp nhãn `Nữ` — không phân biệt hoa thường");
        command.BirthDate.ShouldBe(new DateOnly(2026, 11, 17));
    }

    [Fact]
    public async Task Execute_TheFailedCount_IsTheTrueTotal_AndTheFileHasEveryFailedRow_NothingIsCut()
    {
        var reader = new FakeTabularReader(
            ["Email"], Enumerable.Range(2, 250).Select(n => FakeTabularReader.Row(n, ("Email", null))));

        var outcome = await Executor(reader).ExecuteAsync(Context(), default);

        ParseResult(outcome).GetProperty("failedCount").GetInt32().ShouldBe(250);
        _writerFactory.Rows.Count.ShouldBe(1 + 250, "không còn trần dòng lỗi — tệp giữ đủ mọi dòng");
    }

    [Fact]
    public async Task Execute_ReportsProgress_EveryFiftyRows_NeverReaching100BeforeTheJobIsRecordedAsDone()
    {
        var rows = Enumerable.Range(2, 120).Select(n => (n, $"u{n}@vd.vn")).ToArray();

        await Executor(Rows(rows)).ExecuteAsync(Context(), default);

        _progress.ShouldBe([41, 83]);
        _progress.ShouldAllBe(p => p < 100);
    }

    [Fact]
    public async Task Execute_TheTempSourceIsDeleted_AtTheEnd_OnSuccess()
    {
        await Executor(Rows((2, "a@vd.vn"))).ExecuteAsync(Context(), default);

        _storage.Temp.ShouldBeEmpty();
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("_tmp/khong-phai-json")]
    public async Task Execute_NoInputOrAnInputThatIsNotTheImportJobInput_FailsAsSourceUnreadable(string? input)
    {
        var context = new JobExecutionContext(Guid.NewGuid(), "x.import", input, _ => Task.CompletedTask);

        var outcome = await Executor(Rows()).ExecuteAsync(context, default);

        outcome.Error!.Code.ShouldBe(ImportErrors.SourceUnreadable.Code);
    }

    [Fact]
    public async Task Execute_TheTempFileHasExpired_FailsAsSourceUnreadable()
    {
        _storage.Temp.Clear();

        var outcome = await Executor(Rows((2, "a@vd.vn"))).ExecuteAsync(Context(), default);

        outcome.Error!.Code.ShouldBe(ImportErrors.SourceUnreadable.Code);
        _sender.Sent.ShouldBeEmpty();
    }

    [Fact]
    public async Task Execute_ACorruptFile_FailsTheJob_OnlyBecauseTheFileCannotBeRead_AndCleansUp()
    {
        var reader = new FakeTabularReader(["Email"], [], openFailure: new TabularFormatException("hỏng"));

        var outcome = await Executor(reader).ExecuteAsync(Context(), default);

        outcome.Error!.Code.ShouldBe(ImportErrors.SourceUnreadable.Code);
        _storage.Temp.ShouldBeEmpty();
    }

    [Fact]
    public async Task Execute_TheFileBreaksMidWay_TheRowsAlreadyWrittenStay_AndTheJobFails()
    {
        // Đếm lần đầu đọc trọn được, lần đọc thứ hai hỏng sau dòng 2: nhập một phần rồi tệp hỏng.
        var outcome = await Executor(new FlakyReader()).ExecuteAsync(Context(), default);

        outcome.Error!.Code.ShouldBe(ImportErrors.SourceUnreadable.Code);
        _sender.Sent.Select(c => c.Email).ShouldBe(["a@vd.vn"], "dòng đã ghi trước khi tệp hỏng giữ nguyên");
    }

    [Fact]
    public async Task Execute_AnExceptionFromTheSender_IsNotSwallowedPerRow()
    {
        var executor = Executor(Rows((2, "a@vd.vn")), sender: new ThrowingSender());

        await Should.ThrowAsync<InvalidOperationException>(() => executor.ExecuteAsync(Context(), default));

        _storage.Temp.ShouldBeEmpty("dù ném, tệp tạm vẫn được dọn (finally)");
    }

    [Fact]
    public async Task Execute_ARequestThatIsNotAResult_IsAProgrammingError()
    {
        var executor = Executor(Rows((2, "a@vd.vn")), sender: new NonResultSender());

        await Should.ThrowAsync<InvalidOperationException>(() => executor.ExecuteAsync(Context(), default));
    }

    // Lần mở đầu (đếm) chạy trọn; lần mở sau hỏng sau khi đưa ra dòng đầu.
    private sealed class FlakyReader : ITabularReader
    {
        private int _opens;

        public Task<ITabularSource> OpenAsync(Stream content, CancellationToken ct)
        {
            _opens++;
            var rows = new[] { FakeTabularReader.Row(2, ("Email", "a@vd.vn")), FakeTabularReader.Row(3, ("Email", "b@vd.vn")) };
            return Task.FromResult<ITabularSource>(new FakeTabularSource(
                ["Email"], _opens == 1 ? rows : rows[..1], _opens == 1 ? null : new TabularFormatException("hỏng giữa chừng")));
        }
    }

    // Lệnh của `failEmail` hỏng đúng LẦN ĐẦU, lần sau thành công — dòng sửa lại sau một dòng sai cùng khoá.
    private sealed class OneShotFailureSender(ScriptedSender inner, string failEmail) : MediatR.ISender
    {
        private bool _failed;

        public async Task<object?> Send(object request, CancellationToken cancellationToken = default)
        {
            if (_failed)
                inner.Failures.Remove(failEmail);

            _failed = true;
            return await inner.Send(request, cancellationToken);
        }

        public Task<TResponse> Send<TResponse>(MediatR.IRequest<TResponse> request, CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public Task Send<TRequest>(TRequest request, CancellationToken cancellationToken = default)
            where TRequest : MediatR.IRequest
            => throw new NotSupportedException();

        public IAsyncEnumerable<TResponse> CreateStream<TResponse>(MediatR.IStreamRequest<TResponse> request, CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public IAsyncEnumerable<object?> CreateStream(object request, CancellationToken cancellationToken = default)
            => throw new NotSupportedException();
    }

    private sealed class ThrowingSender : MediatR.ISender
    {
        public Task<object?> Send(object request, CancellationToken cancellationToken = default)
            => throw new InvalidOperationException("lỗi lập trình trong lệnh");

        public Task<TResponse> Send<TResponse>(MediatR.IRequest<TResponse> request, CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public Task Send<TRequest>(TRequest request, CancellationToken cancellationToken = default)
            where TRequest : MediatR.IRequest
            => throw new NotSupportedException();

        public IAsyncEnumerable<TResponse> CreateStream<TResponse>(MediatR.IStreamRequest<TResponse> request, CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public IAsyncEnumerable<object?> CreateStream(object request, CancellationToken cancellationToken = default)
            => throw new NotSupportedException();
    }

    private sealed class NonResultSender : MediatR.ISender
    {
        public Task<object?> Send(object request, CancellationToken cancellationToken = default)
            => Task.FromResult<object?>("không phải Result");

        public Task<TResponse> Send<TResponse>(MediatR.IRequest<TResponse> request, CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public Task Send<TRequest>(TRequest request, CancellationToken cancellationToken = default)
            where TRequest : MediatR.IRequest
            => throw new NotSupportedException();

        public IAsyncEnumerable<TResponse> CreateStream<TResponse>(MediatR.IStreamRequest<TResponse> request, CancellationToken cancellationToken = default)
            => throw new NotSupportedException();

        public IAsyncEnumerable<object?> CreateStream(object request, CancellationToken cancellationToken = default)
            => throw new NotSupportedException();
    }
}
