using System.Net;
using System.Text.Json;
using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Tests.Shared;
using CoreAndSkill.Modules.TrungTam.Application.Teachers;
using Npgsql;
using Shouldly;
using Xunit;
using Cell = CoreAndSkill.Modules.TrungTam.IntegrationTests.ImportFiles.Cell;

namespace CoreAndSkill.Modules.TrungTam.IntegrationTests;

// Nhập tệp của ba danh mục gốc (Học sinh, Giáo viên, Môn học), gọi THẬT hai endpoint của mỗi tài nguyên — `POST …/import/template` và `POST …/import` multipart —
// rồi chạy việc nền (bộ phát nền bị gỡ khỏi host thử; test gọi JobRunner như ImportJobDatabaseTests của Core) và đọc kết quả việc, tệp dòng lỗi, dữ liệu qua HTTP.
// Hợp đồng: docs/contracts/du-an/{students §8–9, teachers §6–7, subjects §6–7}.md và docs/contracts/exports.md §2; nghiệp vụ: spec/trung-tam-day-them/README.md CH-US-03,
// CH-BR-09…17, hoc-sinh HS-AC-03.x, giao-vien GV-AC-03.x, mon-hoc MH-AC-04.x. Mỗi test gieo lại dữ liệu nền (TrungTamWorld) nên được nhập và sửa tuỳ ý.
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class TrungTamImportEndpointsTests(TrungTamWriteFixture fixture) : IClassFixture<TrungTamWriteFixture>, IAsyncLifetime
{
    private const string ErrorColumn = "Lỗi";

    private static readonly string[] StudentKeys = ["fullName", "birthDate", "schoolClass", "parentName", "parentPhone", "note"];
    private static readonly string[] StudentLabels = ["Họ tên", "Ngày sinh", "Lớp phổ thông", "Phụ huynh", "SĐT phụ huynh", "Ghi chú"];
    private static readonly string[] TeacherKeys = ["fullName", "phone", "subjectNames", "note"];
    private static readonly string[] TeacherLabels = ["Họ tên", "SĐT", "Môn dạy", "Ghi chú"];
    private static readonly string[] SubjectKeys = ["name"];
    private static readonly string[] SubjectLabels = ["Tên môn"];

    private TrungTamWorld W { get; set; } = null!;

    private TrungTamTestHost Host => fixture.Host;

    public async Task InitializeAsync() => W = await Host.CreateWorldAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    // ---- Dựng ------------------------------------------------------------------------------------------------------------------

    private static string Presentation(string[] keys, string[] labels)
        => TrungTamApi.Presentation(keys.Zip(labels).ToDictionary(p => p.First, p => p.Second));

    private static string Date(DateOnly date) => date.ToString("dd/MM/yyyy");

    private async Task<ApiReply> PostImportAsync(string resource, byte[] file, string[] keys, string[] labels, string fileName = "tep.csv")
        => await W.Api.PostFileAsync($"{resource}/import", file, fileName, Presentation(keys, labels));

    // Gửi tệp, khẳng định request qua (200 + jobId), chạy việc nền, trả kết quả.
    private async Task<ImportOutcome> ImportAsync(string resource, byte[] file, string[] keys, string[] labels, string fileName = "tep.csv")
    {
        var reply = await PostImportAsync(resource, file, keys, labels, fileName);
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Envelope.GetProperty("success").GetBoolean().ShouldBeTrue();
        var jobId = Guid.Parse(reply.Data.GetProperty("jobId").GetString()!);

        var outcome = await ImportRunner.RunAsync(Host, W, jobId);
        outcome.Status.ShouldBe("succeeded", "dòng lỗi không làm việc hỏng — chỉ tệp không đọc trọn được mới làm việc hỏng");
        return outcome;
    }

    private Task<ImportOutcome> ImportStudentsAsync(params string[] lines)
        => ImportAsync("students", ImportFiles.Csv([string.Join(",", StudentLabels), .. lines]), StudentKeys, StudentLabels);

    private Task<ImportOutcome> ImportTeachersAsync(params string[] lines)
        => ImportAsync("teachers", ImportFiles.Csv([string.Join(",", TeacherLabels), .. lines]), TeacherKeys, TeacherLabels);

    private Task<ImportOutcome> ImportSubjectsAsync(params string[] lines)
        => ImportAsync("subjects", ImportFiles.Csv([string.Join(",", SubjectLabels), .. lines]), SubjectKeys, SubjectLabels);

    private async Task<List<JsonElement>> ListAsync(string resource)
    {
        var reply = await W.Api.GetAsync($"{resource}?pageSize=200&sortBy={(resource == "subjects" ? "name" : "fullName")}");
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        return reply.Data.GetProperty("items").EnumerateArray().ToList();
    }

    private static string StringOf(JsonElement item, string property) => item.GetProperty(property).GetString()!;

    private async Task<List<JsonElement>> StudentsNamedAsync(string name)
        => (await ListAsync("students")).Where(s => string.Equals(StringOf(s, "fullName"), name, StringComparison.Ordinal)).ToList();

    private async Task<JsonElement> TeacherAsync(string name)
        => (await ListAsync("teachers")).Single(t => StringOf(t, "fullName") == name);

    private static string[] SubjectNamesOf(JsonElement teacher)
        => teacher.GetProperty("subjects").EnumerateArray().Select(s => StringOf(s, "name")).Order(StringComparer.Ordinal).ToArray();

    private static string Rendered(Error error, string names)
        => MessageTemplateRenderer.Render(error.MessageTemplate, new Dictionary<string, string> { ["Names"] = names });

    private Task<long> CountAsync(string sql) => Host.Db.CountAsync(sql);

    private async Task<(long Jobs, long Queued)> JobCountsAsync()
        => (await CountAsync("SELECT count(*) FROM core.job"), await CountAsync("SELECT count(*) FROM core.outbox_message WHERE event_type = 'core.job.queued.v1'"));

    // ---- Tệp mẫu (students §8, teachers §6, subjects §6) --------------------------------------------------------------------

    public static TheoryData<string, string, string, string> Templates => new()
    {
        { "students", "hoc-sinh-mau-nhap.xlsx", string.Join('|', StudentKeys), string.Join('|', StudentLabels) },
        { "teachers", "giao-vien-mau-nhap.xlsx", string.Join('|', TeacherKeys), string.Join('|', TeacherLabels) },
        { "subjects", "mon-hoc-mau-nhap.xlsx", string.Join('|', SubjectKeys), string.Join('|', SubjectLabels) },
    };

    [Theory]
    [MemberData(nameof(Templates))]
    public async Task Template_WithLabels_IsAnXlsx_WithExactlyOneHeaderRowOfTheLabels_NoExampleRow_AndTheDocumentedFileName(
        string resource, string fileName, string keys, string labels)
    {
        var presentation = new { presentation = new { labels = keys.Split('|').Zip(labels.Split('|')).ToDictionary(p => p.First, p => p.Second) } };

        var reply = await W.Api.PostAsync($"{resource}/import/template", presentation);

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Response.Content.Headers.ContentType!.MediaType.ShouldBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        reply.Response.Content.Headers.ContentDisposition!.FileName!.Trim('"').ShouldBe(fileName);
        reply.Bytes.Take(2).ShouldBe([(byte)'P', (byte)'K']);
        var (headers, rows) = await ImportFiles.ReadAsync(Host, reply.Bytes);
        headers.ShouldBe(labels.Split('|'), "đúng các cột của form Thêm, cùng thứ tự, tiêu đề là nhãn FE gửi");
        rows.ShouldBeEmpty("không dòng ví dụ — dòng ví dụ quên xoá sẽ thành bản ghi thật");
    }

    [Theory]
    [MemberData(nameof(Templates))]
    public async Task Template_WithAnEmptyBody_HasTheColumnKeysAsHeaders(string resource, string fileName, string keys, string labels)
    {
        _ = (fileName, labels);

        var reply = await W.Api.PostAsync($"{resource}/import/template", new { });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        (await ImportFiles.ReadAsync(Host, reply.Bytes)).Headers.ShouldBe(keys.Split('|'));
    }

    [Theory]
    [InlineData("students", "status")]
    [InlineData("students", "schoolName")]
    [InlineData("teachers", "status")]
    [InlineData("subjects", "color")]
    public async Task Template_HasNoColumnForSystemOrRemovedFields(string resource, string forbidden)
    {
        var reply = await W.Api.PostAsync($"{resource}/import/template", new { });

        (await ImportFiles.ReadAsync(Host, reply.Bytes)).Headers.Select(h => h.ToLowerInvariant()).ShouldNotContain(forbidden.ToLowerInvariant());
    }

    [Fact]
    public async Task Template_WithAPresentationNamingAColumnThatDoesNotExist_Is400_ValidationFailed_OnPresentation()
    {
        var reply = await W.Api.PostAsync("students/import/template", new { presentation = new { labels = new { khongCo = "X" } } });

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.VALIDATION.FAILED");
        reply.Envelope.GetProperty("error").GetProperty("fieldErrors").TryGetProperty("Presentation", out _).ShouldBeTrue(reply.Describe());
    }

    [Fact]
    public async Task Template_WritesNothing_NoJobNoAuditRow()
    {
        var auditBefore = await CountAsync("SELECT count(*) FROM core.audit_log");

        await W.Api.PostAsync("students/import/template", new { });

        (await CountAsync("SELECT count(*) FROM core.audit_log")).ShouldBe(auditBefore);
        (await JobCountsAsync()).ShouldBe((0, 0));
    }

    // ---- Học sinh --------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Students_AValidFile_AddsExactlyTheRowsOfTheFile_AsStudying_WithTheCellValuesOfTheForm()
    {
        var before = (await ListAsync("students")).Count;

        var outcome = await ImportStudentsAsync(
            "Lê Văn Cường,,,,,",
            "Phạm Thị Mai,12/03/2015,5A,Phạm Văn Cha,0911000111,Ghi chú mẫu",
            "Hoàng Quốc Việt,2014-07-05,6B,,,");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((3, 3, 0));
        outcome.IgnoredColumns.ShouldBeEmpty();
        outcome.ResultFileId.ShouldBeNull("không dòng lỗi thì không tệp dòng lỗi");
        (await ListAsync("students")).Count.ShouldBe(before + 3);
        var mai = (await StudentsNamedAsync("Phạm Thị Mai")).ShouldHaveSingleItem();
        StringOf(mai, "status").ShouldBe("studying", "HS-BR-01: học sinh nhập vào luôn Đang học");
        StringOf(mai, "birthDate").ShouldBe("2015-03-12", "dd/MM/yyyy theo phần trình bày");
        StringOf(mai, "parentPhone").ShouldBe("0911000111", "SĐT là chữ — giữ số 0 đầu");
        StringOf(mai, "schoolClass").ShouldBe("5A");
        StringOf(mai, "note").ShouldBe("Ghi chú mẫu");
        StringOf((await StudentsNamedAsync("Hoàng Quốc Việt")).Single(), "birthDate").ShouldBe("2014-07-05", "yyyy-MM-dd cũng được nhận");
        (await StudentsNamedAsync("Lê Văn Cường")).Single().GetProperty("birthDate").ValueKind.ShouldBe(JsonValueKind.Null, "ô trống để trống như form Thêm");
    }

    [Fact]
    public async Task Students_RowErrors_GoToTheFailureFile_InFileOrder_WithTheOriginalValues_AndTheErrorColumn_WhileTheValidRowIsAdded()
    {
        var tomorrow = W.Today.AddDays(1);
        var longName = new string('x', 201);

        var outcome = await ImportStudentsAsync(
            ",12/03/2015,,,,",
            $"Nguyễn Tương Lai,{Date(tomorrow)},,,,",
            "Nguyễn Ngày Xấu,abc,,,,",
            $"{longName},,,,,",
            $"Học Sinh Tốt,{Date(W.Today)},,,,");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((5, 1, 4));
        outcome.FailureHeaders.ShouldBe([.. StudentLabels, ErrorColumn], "cột của tệp mẫu rồi cột lỗi");
        outcome.FailureFileName.ShouldStartWith("hoc-sinh-dong-loi-");
        outcome.FailureFileName.ShouldEndWith("Z.xlsx");
        outcome.FailureRows.Count.ShouldBe(4);
        outcome.FailureRows.Select(r => r.Values["Họ tên"]).ShouldBe([null, "Nguyễn Tương Lai", "Nguyễn Ngày Xấu", longName], "thứ tự tệp gốc, giá trị gốc");
        outcome.FailureRows[1].Values["Ngày sinh"].ShouldBe(Date(tomorrow));
        outcome.ErrorOf(0).ShouldStartWith("Họ tên:", Case.Sensitive);
        outcome.ErrorOf(1).ShouldStartWith("Ngày sinh:", Case.Sensitive);
        outcome.ErrorOf(2).ShouldStartWith("Ngày sinh:", Case.Sensitive);
        outcome.ErrorOf(3).ShouldStartWith("Họ tên:", Case.Sensitive);
        (await StudentsNamedAsync("Học Sinh Tốt")).ShouldHaveSingleItem("hôm nay là ngày sinh hợp lệ (HS-AC-03.4: biên trên)");
        (await StudentsNamedAsync("Nguyễn Tương Lai")).ShouldBeEmpty("dòng lỗi không được ghi");
    }

    [Fact]
    public async Task Students_AnExcelDateCellAndANumericPhoneCell_AreImported_WithoutAddingTheLostLeadingZero()
    {
        var file = ImportFiles.Xlsx(
            StudentLabels,
            [Cell.Text("Vũ Ô Ngày"), Cell.Date(new DateOnly(2015, 3, 12)), Cell.Blank, Cell.Blank, Cell.Number(912345678), Cell.Blank],
            [Cell.Text("Vũ Chữ Ngày"), Cell.Text("12/03/2015"), Cell.Blank, Cell.Blank, Cell.Text("0912345678"), Cell.Blank]);

        var outcome = await ImportAsync("students", file, StudentKeys, StudentLabels, "hoc-sinh.xlsx");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((2, 2, 0));
        var dateCell = (await StudentsNamedAsync("Vũ Ô Ngày")).Single();
        StringOf(dateCell, "birthDate").ShouldBe("2015-03-12", "ô kiểu ngày của Excel (CH-BR-10)");
        StringOf(dateCell, "parentPhone").ShouldBe("912345678", "HS-AC-03.6: máy chủ KHÔNG tự thêm số 0 đã mất");
        StringOf((await StudentsNamedAsync("Vũ Chữ Ngày")).Single(), "parentPhone").ShouldBe("0912345678");
    }

    [Fact]
    public async Task Students_ADuplicateOfAnExistingStudent_IsAFailureRow_AndTheExistingStudentIsUnchanged_WhileDifferentBirthDateOrPhoneAreAdded()
    {
        var an = (await StudentsNamedAsync("Nguyễn Văn An")).Single();

        var outcome = await ImportStudentsAsync(
            "Nguyễn Văn An,05/07/2014,,,,",
            "Nguyễn Văn An,10/05/2012,,,0912345678,",
            "Nguyễn Văn An,10/05/2012,,,0999999999,");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((3, 2, 1));
        outcome.FailureRows.ShouldHaveSingleItem().Values["SĐT phụ huynh"].ShouldBe("0912345678");
        outcome.ErrorOf(0).ShouldContain(ImportErrors.DuplicateRow.MessageTemplate);
        var after = await StudentsNamedAsync("Nguyễn Văn An");
        after.Count.ShouldBe(3);
        var original = after.Single(s => StringOf(s, "id") == StringOf(an, "id"));
        original.GetRawText().ShouldBe(an.GetRawText(), "CH-AC-03.13: học sinh có sẵn không đổi — kể cả version");
    }

    [Fact]
    public async Task Students_TheDuplicateKey_IgnoresCaseAndOuterSpaces_ButNotDiacritics_AndABlankCellOnlyMatchesABlankCell()
    {
        // Học sinh có sẵn "Lê Hoàng Cường": không ngày sinh, không SĐT phụ huynh.
        var outcome = await ImportStudentsAsync(
            "lê hoàng cường,,,,,",
            "  LÊ HOÀNG CƯỜNG  ,,,,,",
            "Le Hoang Cuong,,,,,",
            "Lê Hoàng Cường,01/01/2015,,,,");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((4, 2, 2));
        outcome.FailureRows.Select(r => r.Values["Họ tên"]).ShouldBe(["lê hoàng cường", "LÊ HOÀNG CƯỜNG"]);
        (await StudentsNamedAsync("Le Hoang Cuong")).ShouldHaveSingleItem("có phân biệt dấu — không dấu là người khác");
        (await StudentsNamedAsync("Lê Hoàng Cường")).Count.ShouldBe(2, "cùng tên nhưng có ngày sinh — ô trống chỉ giống ô trống");
    }

    [Fact]
    public async Task Students_ADuplicateWithinTheSameFile_IsAFailureRow_AndReimportingTheSameFileAddsNothing()
    {
        var before = (await ListAsync("students")).Count;
        var lines = new[] { "Văn Một,,,,,", "VĂN MỘT,,,,,", "Văn Hai,,,,," };

        var first = await ImportStudentsAsync(lines);
        var second = await ImportStudentsAsync(lines);

        (first.Succeeded, first.FailedCount).ShouldBe((2, 1));
        first.FailureRows.ShouldHaveSingleItem().Values["Họ tên"].ShouldBe("VĂN MỘT");
        (second.TotalRows, second.Succeeded, second.FailedCount).ShouldBe((3, 0, 3), "CH-AC-03.15: nhập lại đúng tệp — mọi dòng là dòng trùng");
        (await ListAsync("students")).Count.ShouldBe(before + 2, "số bản ghi không đổi sau lần nhập lại");
    }

    [Fact]
    public async Task Students_AFailedRow_DoesNotOccupyTheKey_SoALaterRowWithTheSameKeyIsAdded()
    {
        var outcome = await ImportStudentsAsync(
            $"Khoá Thử,,,,,{new string('n', 1001)}",
            "Khoá Thử,,,,,");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((2, 1, 1));
        outcome.ErrorOf(0).ShouldStartWith("Ghi chú:", Case.Sensitive);
        (await StudentsNamedAsync("Khoá Thử")).ShouldHaveSingleItem("chỉ dòng đã GHI mới làm dòng sau thành trùng (CH-BR-12)");
    }

    [Fact]
    public async Task Students_ExtraColumns_AreIgnoredAndNamed_AndTheStatusColumnDoesNotSetTheStatus()
    {
        // Tệp xuất danh sách học sinh mang cột "Trạng thái" (giá trị "Nghỉ"); tệp cũ mang cột "Trường" — HS-AC-03.7, HS-AC-03.8.
        var file = ImportFiles.Csv("Họ tên,Trạng thái,Trường", "Lê Thị Xuất,Nghỉ,THCS Cũ");

        var outcome = await ImportAsync("students", file, StudentKeys, StudentLabels);

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((1, 1, 0));
        outcome.IgnoredColumns.ShouldBe(["Trạng thái", "Trường"], "đúng chữ trong tệp, theo thứ tự cột");
        var student = (await StudentsNamedAsync("Lê Thị Xuất")).Single();
        StringOf(student, "status").ShouldBe("studying");
        student.TryGetProperty("schoolName", out _).ShouldBeFalse();
    }

    [Fact]
    public async Task Students_BlankRowsAreSkipped_AndNotCountedInTheTotal()
    {
        var outcome = await ImportStudentsAsync("Dòng Một,,,,,", "", "", "Dòng Hai,,,,,");

        (outcome.TotalRows, outcome.Succeeded).ShouldBe((2, 2));
    }

    [Fact]
    public async Task Students_ImportingTheFailureFileItself_IgnoresTheErrorColumnSilently_AndAddsNothingTwice()
    {
        var first = await ImportStudentsAsync("Hợp Lệ Một,,,,,", ",12/03/2015,,,,");
        var failureFile = first.FailureBytes.ShouldNotBeNull();
        var before = (await ListAsync("students")).Count;

        var again = await ImportAsync("students", failureFile, StudentKeys, StudentLabels, "dong-loi.xlsx");

        again.IgnoredColumns.ShouldBeEmpty("cột Lỗi bị bỏ qua IM LẶNG, không vào ignoredColumns (luật đọc 3)");
        (again.TotalRows, again.Succeeded, again.FailedCount).ShouldBe((1, 0, 1), "dòng chưa sửa vẫn lỗi");
        (await ListAsync("students")).Count.ShouldBe(before);
    }

    [Fact]
    public async Task Students_StartingAnImport_WritesOneAuditRow_ForTheJob_WithoutTheFileNameOrContent_AndEachAddedStudentGetsTheFormsAuditRows()
    {
        var reply = await PostImportAsync("students", ImportFiles.Csv(string.Join(",", StudentLabels), "Nhật Ký Thử,,,,,"), StudentKeys, StudentLabels, "ten-tep-bi-mat.csv");
        var jobId = Guid.Parse(reply.Data.GetProperty("jobId").GetString()!);
        await ImportRunner.RunAsync(Host, W, jobId);
        var formStudent = (await W.Api.PostAsync("students", new { fullName = "Nhật Ký Form" })).CreatedId;

        var started = await Host.Db.QueryAsync(
            "SELECT target_type, target_id, after_value::text, actor_user_id FROM core.audit_log WHERE action_code = 'trung-tam.student.import'",
            r => (Type: r.GetString(0), Id: r.GetString(1), After: r.GetString(2), Actor: r.GetGuid(3)));
        var row = started.ShouldHaveSingleItem();
        row.Id.ShouldBe(jobId.ToString());
        row.Actor.ShouldBe(W.Tenant.AdminUserId);
        row.After.ShouldNotContain("ten-tep-bi-mat");
        row.After.ShouldNotContain("Nhật Ký Thử");
        using (var after = JsonDocument.Parse(row.After))
            after.RootElement.GetProperty("rowCount").GetInt32().ShouldBe(1);

        var importedId = StringOf((await StudentsNamedAsync("Nhật Ký Thử")).Single(), "id");
        async Task<string[]> ActionsOfAsync(string id) => [.. (await Host.Db.QueryAsync(
            "SELECT action_code FROM core.audit_log WHERE target_id = @id ORDER BY action_code", r => r.GetString(0), new NpgsqlParameter("id", id)))];
        var formActions = await ActionsOfAsync(formStudent.ToString());
        // Ghi chú: hôm nay form Thêm học sinh KHÔNG để lại dòng nhật ký nào theo bản ghi (xem báo cáo) — nên phép so sánh dưới đây hiện là rỗng với rỗng;
        // nó vẫn canh việc đường nhập không ghi DƯ so với form (CH-BR-17).
        (await ActionsOfAsync(importedId)).ShouldBe(formActions, "CH-BR-17: bản ghi nhập vào có cùng dấu vết với bản ghi thêm bằng form");
    }

    // ---- Giáo viên -------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Teachers_AValidRow_AddsTheTeacherAsActive_WithBothSubjects()
    {
        var outcome = await ImportTeachersAsync("Trần Văn Bình,0987654321,\"Toán, Ngữ văn\",Dạy buổi tối");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((1, 1, 0));
        var teacher = await TeacherAsync("Trần Văn Bình");
        StringOf(teacher, "status").ShouldBe("active", "GV-BR-02");
        StringOf(teacher, "phone").ShouldBe("0987654321");
        SubjectNamesOf(teacher).ShouldBe(["Ngữ văn", "Toán"]);
    }

    [Fact]
    public async Task Teachers_ASubjectNameThatDoesNotExist_FailsTheWholeRow_EvenForTheNamesThatDoExist()
    {
        var outcome = await ImportTeachersAsync("Giáo Viên Hoá,,Hoá,", "Giáo Viên Toán Hoá,,\"Toán, Hoá\",");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((2, 0, 2));
        outcome.ErrorOf(0).ShouldContain(Rendered(TeacherErrors.ImportSubjectNotFound, "Hoá"));
        outcome.ErrorOf(1).ShouldContain(Rendered(TeacherErrors.ImportSubjectNotFound, "Hoá")); // chỉ nêu tên không có, không nêu Toán
        (await ListAsync("teachers")).Select(t => StringOf(t, "fullName")).Intersect(["Giáo Viên Hoá", "Giáo Viên Toán Hoá"]).ShouldBeEmpty();
    }

    [Fact]
    public async Task Teachers_ASubjectNameSharedByTwoSubjects_FailsTheRow_AndNoSubjectIsChosen()
    {
        (await W.Api.PostAsync("subjects", new { name = "Toán" })).Status.ShouldBe(HttpStatusCode.Created, "form Thêm vẫn cho trùng tên môn (MH-BR-01)");

        var outcome = await ImportTeachersAsync("Giáo Viên Mơ Hồ,,Toán,", "Giáo Viên Rõ Ràng,,Ngữ văn,");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((2, 1, 1));
        outcome.ErrorOf(0).ShouldContain(Rendered(TeacherErrors.ImportSubjectAmbiguous, "Toán"));
        (await ListAsync("teachers")).Select(t => StringOf(t, "fullName")).ShouldNotContain("Giáo Viên Mơ Hồ");
        SubjectNamesOf(await TeacherAsync("Giáo Viên Rõ Ràng")).ShouldBe(["Ngữ văn"]);
    }

    [Fact]
    public async Task Teachers_ADeletedSubject_IsNotFound_LikeASubjectThatNeverExisted()
    {
        (await W.Api.DeleteAsync($"subjects/{W.SubjectUnused}")).Status.ShouldBe(HttpStatusCode.OK);

        var outcome = await ImportTeachersAsync("Giáo Viên Môn Cũ,,Môn chưa ai dùng,");

        (outcome.Succeeded, outcome.FailedCount).ShouldBe((0, 1));
        outcome.ErrorOf(0).ShouldContain(Rendered(TeacherErrors.ImportSubjectNotFound, "Môn chưa ai dùng"));
    }

    [Fact]
    public async Task Teachers_ABlankSubjectCell_AddsATeacherWithNoSubject()
    {
        var outcome = await ImportTeachersAsync("Giáo Viên Không Môn,,,", "Giáo Viên Dấu Phẩy,,\", ,\",");

        (outcome.Succeeded, outcome.FailedCount).ShouldBe((2, 0));
        SubjectNamesOf(await TeacherAsync("Giáo Viên Không Môn")).ShouldBeEmpty();
        SubjectNamesOf(await TeacherAsync("Giáo Viên Dấu Phẩy")).ShouldBeEmpty("tên rỗng giữa hai dấu phẩy bị bỏ");
    }

    [Fact]
    public async Task Teachers_SubjectNames_IgnoreCaseAndSpaces_ARepeatedSubjectFailsTheRow_AndDiacriticsMatter()
    {
        var outcome = await ImportTeachersAsync(
            "GV Một,,toán,",
            "GV Hai,,\"Toán,   Ngữ văn\",",
            "GV Ba,,\"Toán, toán\",",
            "GV Bốn,,Toan,");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((4, 2, 2));
        SubjectNamesOf(await TeacherAsync("GV Một")).ShouldBe(["Toán"]);
        SubjectNamesOf(await TeacherAsync("GV Hai")).ShouldBe(["Ngữ văn", "Toán"]);
        outcome.FailureRows.Select(r => r.Values["Họ tên"]).ShouldBe(["GV Ba", "GV Bốn"]);
        outcome.ErrorOf(0).ShouldContain(Rendered(TeacherErrors.ImportSubjectRepeated, "toán"));
        outcome.ErrorOf(1).ShouldContain(Rendered(TeacherErrors.ImportSubjectNotFound, "Toan")); // có phân biệt dấu
    }

    [Fact]
    public async Task Teachers_TheSubjectChecksRunInOrder_RepeatedFirst_ThenNotFound_ThenAmbiguous_AndARowReportsOnlyTheFirst()
    {
        (await W.Api.PostAsync("subjects", new { name = "Toán" })).Status.ShouldBe(HttpStatusCode.Created);

        var outcome = await ImportTeachersAsync(
            "Thứ Tự Một,,\"Hoá, hoá\",",
            "Thứ Tự Hai,,\"Hoá, Toán\",",
            "Thứ Tự Ba,,\"Toán, Hoá, Hoá\",");

        outcome.FailedCount.ShouldBe(3);
        outcome.ErrorOf(0).ShouldContain(Rendered(TeacherErrors.ImportSubjectRepeated, "hoá"));
        outcome.ErrorOf(1).ShouldContain(Rendered(TeacherErrors.ImportSubjectNotFound, "Hoá"));
        outcome.ErrorOf(1).ShouldNotContain(Rendered(TeacherErrors.ImportSubjectAmbiguous, "Toán"));
        outcome.ErrorOf(2).ShouldContain(Rendered(TeacherErrors.ImportSubjectRepeated, "Hoá")); // ghi lặp được kiểm trước không có
    }

    [Fact]
    public async Task Teachers_MoreThan50SubjectsInOneCell_FailsTheRow_OnTheSubjectColumn()
    {
        var names = string.Join(", ", Enumerable.Range(1, 51).Select(i => $"Môn {i}"));

        var outcome = await ImportTeachersAsync($"Quá Nhiều Môn,,\"{names}\",");

        (outcome.Succeeded, outcome.FailedCount).ShouldBe((0, 1));
        outcome.ErrorOf(0).ShouldStartWith("Môn dạy:", Case.Sensitive);
    }

    [Fact]
    public async Task Teachers_ABlankName_IsAFailureRowOnTheNameColumn()
    {
        var outcome = await ImportTeachersAsync(",0900000000,Toán,");

        (outcome.Succeeded, outcome.FailedCount).ShouldBe((0, 1));
        outcome.ErrorOf(0).ShouldStartWith("Họ tên:", Case.Sensitive);
    }

    [Fact]
    public async Task Teachers_ADuplicateOfAnExistingTeacher_IsAFailureRow_AndTheExistingTeacherKeepsItsSubjects()
    {
        var before = await TeacherAsync("Phạm Minh Đức");

        var outcome = await ImportTeachersAsync(
            "Phạm Minh Đức,0901234567,Ngữ văn,",
            "phạm minh đức,0911111111,,",
            "Phạm Minh Đức,,,");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((3, 2, 1));
        outcome.FailureRows.ShouldHaveSingleItem().Values["SĐT"].ShouldBe("0901234567");
        outcome.ErrorOf(0).ShouldContain(ImportErrors.DuplicateRow.MessageTemplate);
        var after = (await ListAsync("teachers")).Where(t => string.Equals(StringOf(t, "fullName"), "Phạm Minh Đức", StringComparison.OrdinalIgnoreCase)).ToList();
        after.Count.ShouldBe(3, "bản gốc + khác SĐT + SĐT trống (ô trống chỉ giống ô trống)");
        after.Single(t => StringOf(t, "id") == StringOf(before, "id")).GetRawText().ShouldBe(before.GetRawText(), "GV-AC-03.10: giáo viên có sẵn không đổi, kể cả môn dạy");
    }

    [Fact]
    public async Task Teachers_ADuplicateWithinTheFile_IsAFailureRow_AndReimportingTheSameFileAddsNothing()
    {
        var before = (await ListAsync("teachers")).Count;
        var lines = new[] { "GV Lặp,0900000001,Toán,", "gv lặp,0900000001,,", "GV Khác,,,"};

        var first = await ImportTeachersAsync(lines);
        var second = await ImportTeachersAsync(lines);

        (first.Succeeded, first.FailedCount).ShouldBe((2, 1));
        (second.TotalRows, second.Succeeded, second.FailedCount).ShouldBe((3, 0, 3));
        (await ListAsync("teachers")).Count.ShouldBe(before + 2);
    }

    [Fact]
    public async Task Teachers_AFailedRow_DoesNotOccupyTheKey_SoALaterRowWithTheSameKeyIsAdded()
    {
        var outcome = await ImportTeachersAsync("GV Khoá,0900000002,Hoá,", "GV Khoá,0900000002,Toán,");

        (outcome.Succeeded, outcome.FailedCount).ShouldBe((1, 1));
        SubjectNamesOf(await TeacherAsync("GV Khoá")).ShouldBe(["Toán"]);
    }

    [Fact]
    public async Task Teachers_TheExportedStatusColumn_IsIgnoredAndNamed_AndTheTeacherIsActive()
    {
        var file = ImportFiles.Csv("Họ tên,Trạng thái", "GV Từ Tệp Xuất,Đã nghỉ");

        var outcome = await ImportAsync("teachers", file, TeacherKeys, TeacherLabels);

        outcome.IgnoredColumns.ShouldBe(["Trạng thái"]);
        StringOf(await TeacherAsync("GV Từ Tệp Xuất"), "status").ShouldBe("active");
    }

    [Fact]
    public async Task Teachers_AUserWithImportAndCreate_ButWithoutSubjectsRead_CanImportATeacherWithSubjectNames()
    {
        var api = await Host.LoginWithPermissionsAsync(W, "gv.nhap", "trung-tam.teachers.import", "trung-tam.teachers.create");
        (await api.GetAsync("subjects")).Status.ShouldBe(HttpStatusCode.Forbidden, "chống test rỗng: người này thật sự không có subjects.read");

        var reply = await api.PostFileAsync(
            "teachers/import", ImportFiles.Csv(string.Join(",", TeacherLabels), "GV Không Quyền Môn,,Toán,"), "tep.csv", Presentation(TeacherKeys, TeacherLabels));

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, W, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));
        (outcome.Succeeded, outcome.FailedCount).ShouldBe((1, 0));
        SubjectNamesOf(await TeacherAsync("GV Không Quyền Môn")).ShouldBe(["Toán"]);
    }

    // ---- Môn học ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Subjects_AValidFile_AddsOneSubjectPerRow()
    {
        var before = (await ListAsync("subjects")).Count;

        var outcome = await ImportSubjectsAsync("Hoá", "Sinh", "Sử");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((3, 3, 0));
        new[] { "Hoá", "Sinh", "Sử" }.ShouldBeSubsetOf((await ListAsync("subjects")).Select(s => StringOf(s, "name")).ToList());
        (await ListAsync("subjects")).Count.ShouldBe(before + 3);
    }

    [Fact]
    public async Task Subjects_BlankAndTooLongNames_AreFailureRowsOnTheNameColumn()
    {
        var outcome = await ImportSubjectsAsync("", new string('m', 101), new string('m', 100));

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((2, 1, 1), "dòng trống hoàn toàn bị bỏ qua; 101 ký tự lỗi, 100 ký tự được");
        outcome.ErrorOf(0).ShouldStartWith("Tên môn:", Case.Sensitive);
    }

    [Fact]
    public async Task Subjects_ADuplicateName_IsBlockedOnlyOnTheImportPath_ExistingSubjectUnchanged_AndTheFormStillAllowsIt()
    {
        var math = await W.Api.GetAsync($"subjects/{W.SubjectMath}");
        var versionBefore = StringOf(math.Data, "version");

        var outcome = await ImportSubjectsAsync("toán", "Hoá", "hoá", "Sinh", "Toan");

        (outcome.TotalRows, outcome.Succeeded, outcome.FailedCount).ShouldBe((5, 3, 2));
        outcome.FailureRows.Select(r => r.Values["Tên môn"]).ShouldBe(["toán", "hoá"]);
        outcome.ErrorOf(0).ShouldContain(ImportErrors.DuplicateRow.MessageTemplate);
        (await ListAsync("subjects")).Select(s => StringOf(s, "name")).ShouldContain("Toan", "không dấu là tên khác");
        var after = await W.Api.GetAsync($"subjects/{W.SubjectMath}");
        StringOf(after.Data, "version").ShouldBe(versionBefore, "MH-AC-04.5: môn có sẵn không đổi");
        (await W.Api.PostAsync("subjects", new { name = "Toán" })).Status.ShouldBe(HttpStatusCode.Created, "MH-AC-01.2: form Thêm vẫn cho trùng tên");
    }

    [Fact]
    public async Task Subjects_ADuplicateWithinTheFile_IsAFailureRow_AndReimportingTheSameFileAddsNothing()
    {
        var before = (await ListAsync("subjects")).Count;

        var first = await ImportSubjectsAsync("Văn", "văn");
        var second = await ImportSubjectsAsync("Văn", "văn");

        (first.Succeeded, first.FailedCount).ShouldBe((1, 1));
        (second.TotalRows, second.Succeeded, second.FailedCount).ShouldBe((2, 0, 2));
        (await ListAsync("subjects")).Count.ShouldBe(before + 1);
    }

    [Fact]
    public async Task Subjects_ADeletedSubjectDoesNotBlockImportingItsNameAgain()
    {
        (await W.Api.DeleteAsync($"subjects/{W.SubjectUnused}")).Status.ShouldBe(HttpStatusCode.OK);

        var outcome = await ImportSubjectsAsync("Môn chưa ai dùng");

        (outcome.Succeeded, outcome.FailedCount).ShouldBe((1, 0));
    }

    [Fact]
    public async Task Subjects_AColourColumn_IsIgnoredAndNamed_AndTheSubjectIsStillImported()
    {
        var file = ImportFiles.Csv("Tên môn,Màu", "Địa,xanh");

        var outcome = await ImportAsync("subjects", file, SubjectKeys, SubjectLabels);

        (outcome.Succeeded, outcome.FailedCount).ShouldBe((1, 0));
        outcome.IgnoredColumns.ShouldBe(["Màu"]);
    }

    [Fact]
    public async Task Subjects_AHeaderThatIsTheColumnKey_IsAcceptedAsWellAsTheLabel()
    {
        var reply = await W.Api.PostFileAsync("subjects/import", ImportFiles.Csv("NAME", "Giáo dục công dân"), "tep.csv", Presentation(SubjectKeys, SubjectLabels));

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        var outcome = await ImportRunner.RunAsync(Host, W, Guid.Parse(reply.Data.GetProperty("jobId").GetString()!));
        (outcome.Succeeded, outcome.FailedCount).ShouldBe((1, 0));
    }

    // ---- Lỗi cả tệp: trả ngay ở request, KHÔNG việc, KHÔNG tệp tạm, KHÔNG bản ghi -------------------------------------------

    public static TheoryData<string, string> MissingRequiredColumn => new()
    {
        { "students", "Ngày sinh,Ghi chú\n01/01/2015,x" },
        { "teachers", "SĐT,Môn dạy\n0900000000,Toán" },
        { "subjects", "Màu\nxanh" },
    };

    [Theory]
    [MemberData(nameof(MissingRequiredColumn))]
    public async Task AFileMissingTheRequiredColumn_Is400_ColumnsMismatch_AndNothingIsCreated(string resource, string content)
    {
        var keys = resource switch { "students" => StudentKeys, "teachers" => TeacherKeys, _ => SubjectKeys };
        var labels = resource switch { "students" => StudentLabels, "teachers" => TeacherLabels, _ => SubjectLabels };
        var before = (await ListAsync(resource)).Count;

        var tempFilesBefore = Directory.EnumerateFiles(Host.FileRootPath, "*", SearchOption.AllDirectories).Count();

        var reply = await PostImportAsync(resource, System.Text.Encoding.UTF8.GetBytes(content + "\n"), keys, labels);

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.IMPORT.COLUMNS_MISMATCH");
        reply.Envelope.GetProperty("error").GetProperty("messageParams").GetProperty("MissingColumns").GetString().ShouldBe(keys[0]);
        (await JobCountsAsync()).ShouldBe((0, 0), "không việc, không dòng outbox");
        (await ListAsync(resource)).Count.ShouldBe(before);
        Directory.EnumerateFiles(Host.FileRootPath, "*", SearchOption.AllDirectories).Count().ShouldBe(tempFilesBefore, "không tệp tạm mới");
        (await CountAsync($"SELECT count(*) FROM core.audit_log WHERE action_code = 'trung-tam.{resource.TrimEnd('s')}.import'")).ShouldBe(0);
    }

    [Theory]
    [InlineData("students")]
    [InlineData("teachers")]
    [InlineData("subjects")]
    public async Task AFileWithTwoHeadersForTheSameColumn_Is400_ColumnsMismatch_DuplicateColumns(string resource)
    {
        var keys = resource switch { "students" => StudentKeys, "teachers" => TeacherKeys, _ => SubjectKeys };
        var labels = resource switch { "students" => StudentLabels, "teachers" => TeacherLabels, _ => SubjectLabels };

        var reply = await PostImportAsync(resource, ImportFiles.Csv($"{labels[0]},{keys[0]}", "x,y"), keys, labels);

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.IMPORT.COLUMNS_MISMATCH");
        reply.Envelope.GetProperty("error").GetProperty("messageParams").TryGetProperty("DuplicateColumns", out _).ShouldBeTrue(reply.Describe());
        (await JobCountsAsync()).ShouldBe((0, 0));
    }

    public static TheoryData<string, string> UnreadableFiles
    {
        get
        {
            var data = new TheoryData<string, string>();
            foreach (var resource in new[] { "students", "teachers", "subjects" })
            {
                foreach (var kind in new[] { "empty", "tiny-zip", "fake-zip", "not-utf8" })
                    data.Add(resource, kind);
            }

            return data;
        }
    }

    [Theory]
    [MemberData(nameof(UnreadableFiles))]
    public async Task AnEmptyFile_AFakeSpreadsheet_AndABadlyEncodedCsv_Are400_ValidationFailed_OnFile_NotA500(string resource, string kind)
    {
        var keys = resource switch { "students" => StudentKeys, "teachers" => TeacherKeys, _ => SubjectKeys };
        var labels = resource switch { "students" => StudentLabels, "teachers" => TeacherLabels, _ => SubjectLabels };
        byte[] file = kind switch
        {
            "empty" => [],
            "tiny-zip" => [0x50, 0x4B, 0x03, 0x04, 0x01, 0x02, 0x03],
            "fake-zip" => [0x50, 0x4B, 0x03, 0x04, .. Enumerable.Repeat((byte)0x41, 200)],
            _ => [(byte)'a', 10, 0xE9, 0xFF, 10],
        };

        var reply = await PostImportAsync(resource, file, keys, labels, kind.EndsWith("zip", StringComparison.Ordinal) ? "gia-xlsx.xlsx" : "tep.csv");

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.VALIDATION.FAILED");
        reply.Envelope.GetProperty("error").GetProperty("fieldErrors").TryGetProperty("File", out _).ShouldBeTrue(reply.Describe());
        (await JobCountsAsync()).ShouldBe((0, 0));
    }

    [Fact]
    public async Task APresentationThatIsNotJson_Is400_ValidationFailed_OnPresentation_AndNothingIsCreated()
    {
        var reply = await W.Api.PostFileAsync("students/import", ImportFiles.Csv("Họ tên", "Ai Đó"), "tep.csv", "{ không phải json");

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.VALIDATION.FAILED");
        reply.Envelope.GetProperty("error").GetProperty("fieldErrors").TryGetProperty("Presentation", out _).ShouldBeTrue(reply.Describe());
        (await JobCountsAsync()).ShouldBe((0, 0));
    }

    // ---- Quyền: đòi CẢ HAI khoá, cho CẢ HAI endpoint (CH-BR-15) --------------------------------------------------------------

    public static TheoryData<string, string> OnlyOneOfTheTwoKeys => new()
    {
        { "students", "import" }, { "students", "create" },
        { "teachers", "import" }, { "teachers", "create" },
        { "subjects", "import" }, { "subjects", "create" },
    };

    [Theory]
    [MemberData(nameof(OnlyOneOfTheTwoKeys))]
    public async Task AUserWithOnlyOneOfTheTwoKeys_IsRefused_With403_OnBothEndpoints_AndNothingIsCreated(string resource, string heldAction)
    {
        var keys = resource switch { "students" => StudentKeys, "teachers" => TeacherKeys, _ => SubjectKeys };
        var labels = resource switch { "students" => StudentLabels, "teachers" => TeacherLabels, _ => SubjectLabels };
        var api = await Host.LoginWithPermissionsAsync(W, $"chi.{heldAction}", $"trung-tam.{resource}.{heldAction}");

        var template = await api.PostAsync($"{resource}/import/template", new { });
        var import = await api.PostFileAsync($"{resource}/import", ImportFiles.Csv(string.Join(",", labels), "Người Lạ"), "tep.csv", Presentation(keys, labels));

        template.Status.ShouldBe(HttpStatusCode.Forbidden, $"template: {template.Describe()}");
        template.ErrorCode.ShouldBe("CORE.AUTH.FORBIDDEN");
        import.Status.ShouldBe(HttpStatusCode.Forbidden, $"import: {import.Describe()}");
        import.ErrorCode.ShouldBe("CORE.AUTH.FORBIDDEN");
        (await JobCountsAsync()).ShouldBe((0, 0));
    }

    [Theory]
    [InlineData("students")]
    [InlineData("teachers")]
    [InlineData("subjects")]
    public async Task AUserWithBothKeys_IsAccepted_OnBothEndpoints(string resource)
    {
        var keys = resource switch { "students" => StudentKeys, "teachers" => TeacherKeys, _ => SubjectKeys };
        var labels = resource switch { "students" => StudentLabels, "teachers" => TeacherLabels, _ => SubjectLabels };
        var api = await Host.LoginWithPermissionsAsync(W, "du.hai.khoa", $"trung-tam.{resource}.import", $"trung-tam.{resource}.create");

        var template = await api.PostAsync($"{resource}/import/template", new { });
        var import = await api.PostFileAsync($"{resource}/import", ImportFiles.Csv(string.Join(",", labels), "Người Được Phép"), "tep.csv", Presentation(keys, labels));

        template.Status.ShouldBe(HttpStatusCode.OK, template.Describe());
        import.Status.ShouldBe(HttpStatusCode.OK, import.Describe());
        Guid.TryParse(import.Data.GetProperty("jobId").GetString(), out _).ShouldBeTrue();
    }

    [Theory]
    [InlineData("students")]
    [InlineData("teachers")]
    [InlineData("subjects")]
    public async Task AnAnonymousCaller_IsRefused_With401_OnBothEndpoints(string resource)
    {
        var anonymous = Host.Anonymous();

        var template = await anonymous.PostAsync($"{resource}/import/template", new { });
        var import = await anonymous.PostFileAsync($"{resource}/import", ImportFiles.Csv("x", "y"));

        template.Status.ShouldBe(HttpStatusCode.Unauthorized, template.Describe());
        import.Status.ShouldBe(HttpStatusCode.Unauthorized, import.Describe());
        (await JobCountsAsync()).ShouldBe((0, 0));
    }
}
