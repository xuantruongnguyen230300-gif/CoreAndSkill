using System.Text;
using System.Text.Json;
using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Files;
using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Application.Jobs;
using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Tabular;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Core.Infrastructure.Tabular;
using CoreAndSkill.Core.IntegrationTests.Support;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Core.IntegrationTests.Import;

// Nhập dữ liệu từ đầu đến cuối trên PostgreSQL THẬT — docs/wiki-core/be/15-import-export.md §4, §6; ADR-0158 quyết định 1, 2, 15.
// Đây là test mà EfImportRowWriterTests và ImportJobExecutorTests (không DB) chỉ chứng minh được PHẦN CƠ CHẾ của: dòng lỗi nằm
// GIỮA các dòng đúng thật sự KHÔNG có trong bảng. Không có test này thì việc huỷ theo dõi sau mỗi dòng có thể bị gỡ trong một
// lần tái cấu trúc mà không ai biết (§4.2 "Test bắt buộc").
//
// Core không có luồng nhập nào của riêng nó cho người dùng cuối, nên test dùng định nghĩa chỉ ở test (RoleImportTestKit) ánh xạ
// mỗi dòng sang CreateRoleCommand THẬT — validator, handler, nhật ký, transaction của chính lệnh đó; chỉ mục duy nhất theo
// (tenant, tên chuẩn hoá) là nguồn của lỗi trùng khoá thật từ DB.
// Đường chạy: StartImportCommand (kiểm tệp, tạo việc + dòng outbox + dòng nhật ký) -> JobRunner.RunAsync (bộ phát nền bị gỡ khỏi
// host, test tự gọi) -> ImportJobExecutor -> ISender.Send(CreateRoleCommand) cho từng dòng.
// Cần Docker daemon — dựng PostgreSQL thật qua Testcontainers (PostgresFixture). Máy không có
// Docker: loại nhóm này bằng `--filter "Category!=RequiresDocker"`.
// Xem docs/wiki-core/be/04-testing-strategy.md §4.2. CI không bao giờ dùng filter đó — CI luôn có Docker daemon.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class ImportJobDatabaseTests(PostgresFixture db) : IAsyncLifetime
{
    private const string ImportType = RoleImportTestDefinition.ImportType;

    // Dài hơn 256 ký tự: validator của CreateRoleCommand trả MAX_LENGTH — dòng lỗi nằm GIỮA các dòng đúng.
    private static readonly string TooLong = "imp-" + new string('x', 300);

    private readonly RoleImportBehavior _behavior = new();
    private B4DockerHost _host = null!;
    private TestTenant _tenant = null!;

    public async Task InitializeAsync()
    {
        await db.ResetAsync();
        await CreateHostAsync(null);
    }

    public async Task DisposeAsync() => await _host.DisposeAsync();

    private async Task CreateHostAsync(IReadOnlyDictionary<string, string?>? config)
    {
        if (_host is not null)
            await _host.DisposeAsync();

        _host = new B4DockerHost(db.ConnectionString, config, services =>
        {
            services.AddSingleton(_behavior);
            services.AddScoped<IImportDefinition, RoleImportTestDefinition>();
        });
        _tenant = await _host.CreateTenantAsync("DV-IMPORT");
    }

    private static MemoryStream Csv(params string[] lines)
        => new(Encoding.UTF8.GetBytes(string.Join("\n", lines) + "\n"));

    private Task<Result<Guid>> StartAsync(Stream file)
        => _host.AsAsync(_tenant, sp => sp.GetRequiredService<ISender>().Send(new StartImportCommand(ImportType, file, "vai-tro.csv")));

    private async Task<string> TempKeyOfAsync(Guid jobId)
    {
        var keys = await db.QueryAsync(
            "SELECT payload ->> 'input' FROM core.outbox_message WHERE event_type = 'core.job.queued.v1' AND payload ->> 'jobId' = @id",
            r => r.GetString(0),
            new NpgsqlParameter("id", jobId.ToString()));
        return keys.Single();
    }

    private Task<Guid> RunImportAsync(params string[] lines) => RunImportFileAsync(Csv(lines));

    private async Task<Guid> RunImportFileAsync(Stream file)
    {
        var started = await StartAsync(file);
        started.IsSuccess.ShouldBeTrue(started.Error?.Code);

        var jobId = started.Value;
        var input = await TempKeyOfAsync(jobId);
        await _host.AsAsync(_tenant, sp => sp.GetRequiredService<JobRunner>().RunAsync(jobId, input, CancellationToken.None));
        return jobId;
    }

    private async Task<IReadOnlyList<string>> RoleNamesAsync()
        => await db.QueryAsync(
            "SELECT name FROM core.app_role WHERE name LIKE 'imp-%' ORDER BY name",
            r => r.GetString(0));

    private async Task<(string Status, JsonDocument? Result, Guid? ResultFileId)> JobAsync(Guid jobId)
    {
        var rows = await db.QueryAsync(
            "SELECT status, result::text, result_file_id FROM core.job WHERE id = @id",
            r => (r.GetString(0), r.IsDBNull(1) ? null : JsonDocument.Parse(r.GetString(1)), r.IsDBNull(2) ? (Guid?)null : r.GetGuid(2)),
            new NpgsqlParameter("id", jobId));
        return rows.Single();
    }

    // Tệp dòng lỗi của việc: (tiêu đề, các dòng) — đọc lại bằng chính bộ đọc, qua kho tệp thật.
    private async Task<byte[]> FailureFileBytesAsync(Guid jobId)
    {
        var fileId = (await JobAsync(jobId)).ResultFileId.ShouldNotBeNull("có dòng lỗi thì việc mang resultFileId");
        var key = (await db.QueryAsync("SELECT storage_key FROM core.file WHERE id = @id", r => r.GetString(0), new NpgsqlParameter("id", fileId))).Single();
        var opened = await _host.AsAsync(_tenant, sp => sp.GetRequiredService<IFileStorage>().OpenAsync(key, default));
        await using var stream = opened.Value;
        await using var buffer = new MemoryStream();
        await stream.CopyToAsync(buffer);
        return buffer.ToArray();
    }

    private async Task<(IReadOnlyList<string> Headers, List<TabularRow> Rows)> FailureFileAsync(Guid jobId)
    {
        await using var buffer = new MemoryStream(await FailureFileBytesAsync(jobId));
        await using var source = await new TabularReader().OpenAsync(buffer, default);
        var rows = new List<TabularRow>();
        await foreach (var row in source.ReadRowsAsync(default))
            rows.Add(row);

        return (source.Headers, rows);
    }

    // ---- Bẫy §4.2 ----------------------------------------------------------------------------

    [Fact]
    public async Task MiddleErrorRow_IsNotInTheDatabase_AndTheRowsAroundItAre()
    {
        // Dòng 3 của tệp sai ở validator của lệnh tạo — Result thất bại nên TransactionBehavior huỷ chứ không commit.
        var jobId = await RunImportAsync("name", "imp-alpha", TooLong, "imp-beta");

        (await RoleNamesAsync()).ShouldBe(["imp-alpha", "imp-beta"]);

        var job = await JobAsync(jobId);
        job.Status.ShouldBe("succeeded", "nhập một phần vẫn là succeeded; dòng hỏng nằm ở tệp dòng lỗi");
        job.Result!.RootElement.GetProperty("totalRows").GetInt32().ShouldBe(3);
        job.Result.RootElement.GetProperty("succeeded").GetInt32().ShouldBe(2);
        job.Result.RootElement.GetProperty("failedCount").GetInt32().ShouldBe(1);
        job.Result.RootElement.EnumerateObject().Select(p => p.Name).ShouldBe(["totalRows", "succeeded", "failedCount", "ignoredColumns"], ignoreOrder: true); // cột jsonb không giữ thứ tự khoá — chỉ còn bốn khoá này

        var (headers, failedRows) = await FailureFileAsync(jobId);
        headers.ShouldBe(["name", "errors"], "cột của tệp mẫu rồi cột lỗi");
        var failed = failedRows.ShouldHaveSingleItem();
        failed.Values["name"].ShouldBe(TooLong, "giá trị gốc");
        failed.Values["errors"].ShouldBe("name: Tối đa 256 ký tự.", "lỗi của validator quy về nhãn cột");
    }

    [Fact]
    public async Task AFailedRowDoesNotDragTheNextRow_AcrossManyFailuresAndSuccesses()
    {
        var jobId = await RunImportAsync(
            "name", "imp-1", TooLong, "imp-2", TooLong, TooLong, "imp-3", TooLong, "imp-4");

        (await RoleNamesAsync()).ShouldBe(["imp-1", "imp-2", "imp-3", "imp-4"]);
        (await JobAsync(jobId)).Result!.RootElement.GetProperty("failedCount").GetInt32().ShouldBe(4);
        (await FailureFileAsync(jobId)).Rows.Count.ShouldBe(4, "tệp dòng lỗi giữ đủ bốn dòng, theo thứ tự tệp");
    }

    // ---- Mỗi dòng đi qua lệnh tạo thật (ADR-0158 quyết định 1, 15) -----------------------------

    [Fact]
    public async Task EachImportedRow_WritesTheAuditRowOfTheCreateCommandItself_ByTheUserWhoStartedTheJob()
    {
        await RunImportAsync("name", "imp-alpha", "imp-beta");

        var rows = await db.QueryAsync(
            "SELECT target_id, actor_user_id FROM core.audit_log WHERE action_code = @a "
            + "AND target_id IN (SELECT id::text FROM core.app_role WHERE name LIKE 'imp-%')",
            r => (r.GetString(0), r.IsDBNull(1) ? (Guid?)null : r.GetGuid(1)),
            new NpgsqlParameter("a", "core.role.create"));
        rows.Count.ShouldBe(2, "mỗi dòng được nhập ghi dòng nhật ký của chính lệnh tạo vai trò");
        rows.ShouldAllBe(r => r.Item2 == _tenant.AdminUserId, "người thực hiện là người khởi tạo việc");
    }

    [Fact]
    public async Task StartingAnImport_WritesOneAuditRow_ForTheJob_WithoutFileNameOrContent()
    {
        var started = await StartAsync(Csv("name", "imp-alpha", "imp-beta"));

        var rows = await db.QueryAsync(
            "SELECT target_type, target_id, after_value::text, actor_user_id FROM core.audit_log WHERE action_code = @a",
            r => (r.GetString(0), r.GetString(1), r.GetString(2), r.GetGuid(3)),
            new NpgsqlParameter("a", ImportType));
        var row = rows.ShouldHaveSingleItem();
        row.Item1.ShouldBe("core.job");
        row.Item2.ShouldBe(started.Value.ToString());
        row.Item4.ShouldBe(_tenant.AdminUserId);
        using var after = JsonDocument.Parse(row.Item3);
        after.RootElement.GetProperty("importType").GetString().ShouldBe(ImportType);
        after.RootElement.GetProperty("rowCount").GetInt32().ShouldBe(2);
        after.RootElement.GetProperty("fileSizeBytes").GetInt64().ShouldBeGreaterThan(0);
        after.RootElement.GetProperty("jobId").GetGuid().ShouldBe(started.Value);
        row.Item3.ShouldNotContain("vai-tro.csv");
        row.Item3.ShouldNotContain("imp-alpha");
    }

    [Fact]
    public async Task ARefusedFile_WritesNoAuditRow()
    {
        await CreateHostAsync(new Dictionary<string, string?> { ["Core:Import:MaxRows"] = "1" });

        await StartAsync(Csv("name", "imp-1", "imp-2"));

        (await db.CountAsync("SELECT count(*) FROM core.audit_log WHERE action_code = @a", new NpgsqlParameter("a", ImportType))).ShouldBe(0);
    }

    // ---- Chống trùng (§4.4) ------------------------------------------------------------------

    [Fact]
    public async Task ADuplicateWithinTheSameFile_IsSkipped_NotOverwritten_AndReportedWithTheDuplicateCode()
    {
        var jobId = await RunImportAsync("name", "imp-alpha", "imp-beta", "IMP-ALPHA");

        (await RoleNamesAsync()).ShouldBe(["imp-alpha", "imp-beta"]);
        var failed = (await FailureFileAsync(jobId)).Rows.ShouldHaveSingleItem();
        failed.Values["name"].ShouldBe("IMP-ALPHA");
        failed.Values["errors"].ShouldBe(ImportErrors.DuplicateRow.MessageTemplate);
    }

    [Fact]
    public async Task ReimportingTheSameFile_DoesNotDuplicateData()
    {
        await RunImportAsync("name", "imp-alpha", "imp-beta");
        var again = await RunImportAsync("name", "imp-alpha", "imp-beta");

        (await RoleNamesAsync()).ShouldBe(["imp-alpha", "imp-beta"]);
        var result = (await JobAsync(again)).Result!.RootElement;
        result.GetProperty("succeeded").GetInt32().ShouldBe(0);
        result.GetProperty("failedCount").GetInt32().ShouldBe(2);
    }

    [Fact]
    public async Task ADuplicateTheDefinitionCouldNotSee_IsCaughtByTheCreateCommand_AsARowError_NotAJobFailure()
    {
        // Định nghĩa "quên" kiểm tồn tại (đua nhau giữa hai lần nhập): chỉ luật của lệnh tạo + chỉ mục duy nhất của DB chặn
        // được — luật chỉ handler biết hiện ở kết quả bước thực hiện (ADR-0158 quyết định 4).
        await RunImportAsync("name", "imp-alpha");
        _behavior.SkipExistsCheck = true;

        var jobId = await RunImportAsync("name", "imp-alpha", "imp-beta");

        (await RoleNamesAsync()).ShouldBe(["imp-alpha", "imp-beta"]);
        var job = await JobAsync(jobId);
        job.Status.ShouldBe("succeeded");
        var failed = (await FailureFileAsync(jobId)).Rows.ShouldHaveSingleItem();
        failed.Values["name"].ShouldBe("imp-alpha");
        failed.Values["errors"].ShouldBe(
            MessageTemplateRenderer.Render(RoleErrors.NameDuplicate.MessageTemplate, new Dictionary<string, string> { ["Name"] = "imp-alpha" }),
            "luật của handler: một lỗi, đúng câu của endpoint tạo vai trò");
    }

    // ---- Tệp kết quả -------------------------------------------------------------------------

    [Fact]
    public async Task TheFailedRows_AreAlsoAFileOwnedByTheJob_ForDownload()
    {
        var jobId = await RunImportAsync("name", "imp-alpha", TooLong);

        var job = await JobAsync(jobId);
        job.ResultFileId.ShouldNotBeNull();
        var owner = await db.QueryAsync(
            "SELECT owner_table, owner_id, purpose FROM core.file WHERE id = @id",
            r => (r.GetString(0), r.GetGuid(1), r.GetString(2)),
            new NpgsqlParameter("id", job.ResultFileId!.Value));
        owner.Single().ShouldBe(("core.job", jobId, "job-result"));
    }

    [Fact]
    public async Task ARunWithNoFailures_HasNoResultFile()
    {
        var jobId = await RunImportAsync("name", "imp-alpha", "imp-beta");

        (await JobAsync(jobId)).ResultFileId.ShouldBeNull();
    }

    // ---- Trần số dòng (§6): 422 và KHÔNG tạo việc ---------------------------------------------

    [Fact]
    public async Task MoreRowsThanTheCap_IsRefusedWith422Semantics_AndNoJobNoOutboxRowNoTempFile()
    {
        await CreateHostAsync(new Dictionary<string, string?> { ["Core:Import:MaxRows"] = "3" });

        var result = await StartAsync(Csv("name", "imp-1", "imp-2", "imp-3", "imp-4"));

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(ImportErrors.TooManyRows.Code);
        result.Error.Type.ShouldBe(ErrorType.BusinessRule);
        (await db.CountAsync("SELECT count(*) FROM core.job")).ShouldBe(0, "đếm TRƯỚC khi tạo việc");
        (await db.CountAsync("SELECT count(*) FROM core.outbox_message WHERE event_type = 'core.job.queued.v1'")).ShouldBe(0);
        Directory.EnumerateFiles(_host.Factory.FileRootPath, "*", SearchOption.AllDirectories).ShouldBeEmpty("không có tệp tạm nào được ghi");
    }

    [Fact]
    public async Task ExactlyTheCap_IsAccepted()
    {
        await CreateHostAsync(new Dictionary<string, string?> { ["Core:Import:MaxRows"] = "3" });

        var result = await StartAsync(Csv("name", "imp-1", "imp-2", "imp-3"));

        result.IsSuccess.ShouldBeTrue();
    }

    [Fact]
    public async Task AFileMissingARequiredColumn_IsRefused_BeforeAnyJobIsCreated()
    {
        var result = await StartAsync(Csv("ten", "imp-1"));

        result.IsFailure.ShouldBeTrue();
        result.Error!.Code.ShouldBe(ImportErrors.ColumnsMismatch.Code);
        result.Error.Params["MissingColumns"].ShouldBe("name");
        (await db.CountAsync("SELECT count(*) FROM core.job")).ShouldBe(0);
    }

    [Fact]
    public async Task ADuplicatedHeaderOfTheRealReader_IsColumnsMismatch_NotAFileError()
    {
        var result = await StartAsync(Csv("name,NAME", "imp-1,imp-2"));

        result.Error!.Code.ShouldBe(ImportErrors.ColumnsMismatch.Code);
        result.Error.Params["DuplicateColumns"].ShouldBe("name");
        (await db.CountAsync("SELECT count(*) FROM core.job")).ShouldBe(0);
    }

    [Fact]
    public async Task TheTempSourceFile_IsGoneOnceTheJobFinishes()
    {
        await RunImportAsync("name", "imp-alpha");

        Directory.EnumerateFiles(Path.Combine(_host.Factory.FileRootPath, "_tmp"), "*", SearchOption.AllDirectories).ShouldBeEmpty();
    }

    // ---- Cột lạ, ô CSV bắt đầu bằng ký tự công thức (ADR-0158 quyết định 8, 40) --------------------

    [Fact]
    public async Task AnUnknownColumn_IsInTheIgnoredColumnsOfTheJobResult_NotAnError_AndTheRowsAreStillImported()
    {
        var jobId = await RunImportAsync("name,Khối", "imp-alpha,10", "imp-beta,11");

        (await RoleNamesAsync()).ShouldBe(["imp-alpha", "imp-beta"]);
        var result = (await JobAsync(jobId)).Result!.RootElement;
        result.GetProperty("ignoredColumns").EnumerateArray().Select(c => c.GetString()).ShouldBe(["Khối"]);
        result.GetProperty("failedCount").GetInt32().ShouldBe(0);
    }

    [Fact]
    public async Task ACsvCellStartingWithAQuoteAndAFormulaCharacter_IsReadBackWithoutTheQuote()
    {
        // Bộ ghi CSV thêm `'` phía trước ô bắt đầu bằng ký tự công thức; bộ đọc gỡ đúng một dấu — tệp xuất nhập lại không đổi dữ liệu.
        await RunImportAsync("name", "'=1+1", "'-vai-tro", "''=giu-nhay-dau");

        var names = await db.QueryAsync(
            "SELECT name FROM core.app_role WHERE name LIKE '%vai-tro' OR name LIKE '%1+1' OR name LIKE '%giu-nhay-dau'", r => r.GetString(0));
        names.ShouldBe(["=1+1", "-vai-tro", "'=giu-nhay-dau"], ignoreOrder: true);
    }

    // ---- Tệp dòng lỗi (ADR-0158 quyết định 43) ---------------------------------------------------

    [Fact]
    public async Task TheFailureFile_IsAnXlsx_NamedAfterThePrefixAndTheTime_OwnedByTheJob()
    {
        var jobId = await RunImportAsync("name", "imp-alpha", TooLong);

        var fileId = (await JobAsync(jobId)).ResultFileId!.Value;
        var file = (await db.QueryAsync(
            "SELECT original_name, content_type, owner_table, owner_id, purpose FROM core.file WHERE id = @id",
            r => (r.GetString(0), r.GetString(1), r.GetString(2), r.GetGuid(3), r.GetString(4)),
            new NpgsqlParameter("id", fileId))).Single();
        file.Item1.ShouldStartWith("vai-tro-thu-dong-loi-");
        file.Item1.ShouldEndWith("Z.xlsx");
        file.Item2.ShouldBe(FileContentDetector.Xlsx, "luôn .xlsx dù tệp nhập là CSV; purpose job-result nhận nội dung này");
        (file.Item3, file.Item4, file.Item5).ShouldBe(("core.job", jobId, "job-result"));
        (await FailureFileBytesAsync(jobId)).Take(2).ShouldBe(new byte[] { 0x50, 0x4B }, "chữ ký tệp nén của .xlsx");
    }

    [Fact]
    public async Task TheFailureFile_NeutralisesFormulaCharacters_EveryCellIsText_AndTheOriginalValueIsKept()
    {
        // Giá trị độc trong tệp người khác gửi lên không được thành công thức ở máy người tải về (wiki 15 §5.4).
        var jobId = await RunImportAsync("name,Ghi chú", $"={TooLong},=1+1");

        var bytes = await FailureFileBytesAsync(jobId);
        using var zip = new System.IO.Compression.ZipArchive(new MemoryStream(bytes));
        using var sheet = new StreamReader(zip.GetEntry("xl/worksheets/sheet1.xml")!.Open());
        var xml = await sheet.ReadToEndAsync();
        xml.ShouldNotContain("<f>", Case.Sensitive);
        xml.ShouldContain("t=\"inlineStr\"");
        (await FailureFileAsync(jobId)).Rows.Single().Values["name"].ShouldBe($"={TooLong}", "giá trị gốc, không thêm ký tự");
    }

    // Người dùng sửa ngay trên tệp dòng lỗi rồi nhập lại chính tệp đó: cột lỗi bị bỏ qua IM LẶNG, dòng đã vào không nhân đôi.
    [Fact]
    public async Task ImportingTheFailureFileAgain_IgnoresTheErrorColumnSilently_AndDoesNotDuplicateData()
    {
        var first = await RunImportAsync("name", "imp-alpha", TooLong, "imp-beta");
        var failureFile = await FailureFileBytesAsync(first);

        var again = await RunImportFileAsync(new MemoryStream(failureFile));

        var result = (await JobAsync(again)).Result!.RootElement;
        result.GetProperty("ignoredColumns").GetArrayLength().ShouldBe(0, "cột `errors` không vào ignoredColumns");
        result.GetProperty("totalRows").GetInt32().ShouldBe(1);
        result.GetProperty("failedCount").GetInt32().ShouldBe(1, "dòng quá dài vẫn lỗi");
        (await RoleNamesAsync()).ShouldBe(["imp-alpha", "imp-beta"]);
    }
}
