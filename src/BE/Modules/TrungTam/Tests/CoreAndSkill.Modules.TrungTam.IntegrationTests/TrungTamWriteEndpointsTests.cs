using System.Net;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.TrungTam.IntegrationTests;

// Host dùng chung cả lớp test GHI; DỮ LIỆU gieo lại cho từng test (TrungTamWriteEndpointsTests.InitializeAsync) nên mỗi test sửa gì tuỳ ý.
public sealed class TrungTamWriteFixture : IAsyncDisposable
{
    public TrungTamWriteFixture(PostgresFixture db) => Host = new TrungTamTestHost(db);

    internal TrungTamTestHost Host { get; }

    public async ValueTask DisposeAsync() => await Host.DisposeAsync();
}

// Mọi endpoint GHI của module trung-tam (POST/PUT/DELETE), mỗi cái MỘT ca thành công theo hợp đồng `docs/contracts/du-an/*.md`: mã trạng thái đúng con số,
// envelope đúng, và — quan trọng — ĐỌC LẠI qua HTTP để chứng minh lần ghi có hiệu lực (không tin chỉ vào mã 2xx). Dữ liệu nền: TrungTamWorld.
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class TrungTamWriteEndpointsTests(TrungTamWriteFixture fixture) : IClassFixture<TrungTamWriteFixture>, IAsyncLifetime
{
    private TrungTamWorld W { get; set; } = null!;

    public async Task InitializeAsync() => W = await fixture.Host.CreateWorldAsync();

    public Task DisposeAsync() => Task.CompletedTask;

    private async Task<string> VersionOfAsync(string path)
    {
        var reply = await W.Api.GetAsync(path);
        reply.Status.ShouldBe(HttpStatusCode.OK, $"đọc version của {path}: {reply.Describe()}");
        return reply.Data.GetProperty("version").GetString()!;
    }

    private static void ShouldBeCreated(ApiReply reply, string locationEndsWith)
    {
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        reply.Envelope.GetProperty("success").GetBoolean().ShouldBeTrue();
        reply.Response.Headers.Location.ShouldNotBeNull(reply.Describe());
        reply.Response.Headers.Location!.ToString().ShouldEndWith(locationEndsWith);
    }

    private static void ShouldBeOkWithNullData(ApiReply reply)
    {
        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Envelope.GetProperty("success").GetBoolean().ShouldBeTrue();
    }

    // ---- subjects ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Subjects_Post_Creates_Returns201_WithTheIdAndLocation_AndTheSubjectIsReadable()
    {
        var reply = await W.Api.PostAsync("subjects", new { name = "Vật lý" });

        var id = reply.CreatedId;
        ShouldBeCreated(reply, $"/{id}");
        (await W.Api.GetAsync($"subjects/{id}")).Data.GetProperty("name").GetString().ShouldBe("Vật lý");
    }

    [Fact]
    public async Task Subjects_Put_Renames_Returns200_AndTheVersionTokenChanges()
    {
        var before = await VersionOfAsync($"subjects/{W.SubjectMath}");

        var reply = await W.Api.PutAsync($"subjects/{W.SubjectMath}", new { name = "Toán nâng cao", version = before });

        ShouldBeOkWithNullData(reply);
        var after = await W.Api.GetAsync($"subjects/{W.SubjectMath}");
        after.Data.GetProperty("name").GetString().ShouldBe("Toán nâng cao");
        after.Data.GetProperty("version").GetString().ShouldNotBe(before);
    }

    [Fact]
    public async Task Subjects_Delete_OfAnUnusedSubject_Returns200_AndItIsGone()
    {
        var reply = await W.Api.DeleteAsync($"subjects/{W.SubjectUnused}");

        ShouldBeOkWithNullData(reply);
        (await W.Api.GetAsync($"subjects/{W.SubjectUnused}")).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    // ---- teachers ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Teachers_Post_WithSubjects_Creates_Returns201_AndTheSubjectsAreReadable()
    {
        var reply = await W.Api.PostAsync("teachers", new { fullName = "Vũ Thị Lan", phone = "0911222333", note = "Mới", subjectIds = new[] { W.SubjectMath, W.SubjectLiterature } });

        var id = reply.CreatedId;
        ShouldBeCreated(reply, $"/{id}");
        var detail = await W.Api.GetAsync($"teachers/{id}");
        detail.Status.ShouldBe(HttpStatusCode.OK, detail.Describe());
        detail.Data.GetProperty("subjects").GetArrayLength().ShouldBe(2);
    }

    [Fact]
    public async Task Teachers_Put_ChangesTheSubjectsAndStatus_Returns200_AndTheChangeIsReadable()
    {
        var version = await VersionOfAsync($"teachers/{W.TeacherMathEnglish}");

        var reply = await W.Api.PutAsync(
            $"teachers/{W.TeacherMathEnglish}",
            new { fullName = "Phạm Minh Đức", phone = "0901234567", status = "active", note = "Chỉ dạy Văn", subjectIds = new[] { W.SubjectLiterature }, version });

        ShouldBeOkWithNullData(reply);
        var after = await W.Api.GetAsync($"teachers/{W.TeacherMathEnglish}");
        after.Status.ShouldBe(HttpStatusCode.OK, after.Describe());
        after.Data.GetProperty("subjects").EnumerateArray().Select(s => s.GetProperty("id").GetString())
            .ShouldBe([W.SubjectLiterature.ToString()]);
    }

    [Fact]
    public async Task Teachers_Delete_OfATeacherNotAssignedToAnyClass_Returns200_AndItIsGone()
    {
        var reply = await W.Api.DeleteAsync($"teachers/{W.TeacherInactive}");

        ShouldBeOkWithNullData(reply);
        (await W.Api.GetAsync($"teachers/{W.TeacherInactive}")).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    // ---- classes ----------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Classes_Post_WithScheduleAndInitialFee_Creates_Returns201_AndTheFeeAndScheduleAreReadable()
    {
        var reply = await W.Api.PostAsync("classes", new
        {
            name = "Anh văn 8C",
            subjectId = W.SubjectEnglish,
            teacherId = W.TeacherMathEnglish,
            startDate = W.MonthStart,
            endDate = (DateOnly?)null,
            note = "Mới mở",
            schedules = new[] { new { dayOfWeek = 3, startTime = "17:00", endTime = "18:30" } },
            initialFee = 350_000m,
        });

        var id = reply.CreatedId;
        ShouldBeCreated(reply, $"/{id}");
        var detail = await W.Api.GetAsync($"classes/{id}");
        detail.Data.GetProperty("schedules").GetArrayLength().ShouldBe(1);
        var fees = await W.Api.GetAsync($"classes/{id}/fees");
        fees.Data.GetArrayLength().ShouldBe(1);
        fees.Data[0].GetProperty("amount").GetDecimal().ShouldBe(350_000m);
    }

    [Fact]
    public async Task Classes_Put_ChangesNameAndSchedule_Returns200_AndTheChangeIsReadable()
    {
        var version = await VersionOfAsync($"classes/{W.ClassLiterature}");

        var reply = await W.Api.PutAsync($"classes/{W.ClassLiterature}", new
        {
            name = "Ngữ văn 7B (sáng)",
            subjectId = W.SubjectLiterature,
            teacherId = W.TeacherLiterature,
            startDate = W.PreviousMonthStart,
            endDate = (DateOnly?)null,
            note = (string?)null,
            schedules = new[] { new { dayOfWeek = 6, startTime = "08:00", endTime = "09:30" } },
            version,
        });

        ShouldBeOkWithNullData(reply);
        var after = await W.Api.GetAsync($"classes/{W.ClassLiterature}");
        after.Data.GetProperty("name").GetString().ShouldBe("Ngữ văn 7B (sáng)");
        after.Data.GetProperty("schedules").GetArrayLength().ShouldBe(1);
    }

    [Fact]
    public async Task Classes_Delete_OfAClassWithNoEnrollment_Returns200_AndItIsGone()
    {
        var created = await W.Api.PostAsync("classes", new
        {
            name = "Lớp xoá được", subjectId = W.SubjectMath, teacherId = (Guid?)null, startDate = W.MonthStart, endDate = (DateOnly?)null,
            note = (string?)null, schedules = Array.Empty<object>(), initialFee = 100_000m,
        });
        var id = created.CreatedId;

        var reply = await W.Api.DeleteAsync($"classes/{id}");

        ShouldBeOkWithNullData(reply);
        (await W.Api.GetAsync($"classes/{id}")).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Classes_PutFees_SetsANewMonthlyFee_Returns200_AndTheEffectiveFeeFollows()
    {
        var reply = await W.Api.PutAsync($"classes/{W.ClassMath}/fees", new { feeMonth = W.NextMonthStart, amount = 650_000m });

        ShouldBeOkWithNullData(reply);
        var fees = await W.Api.GetAsync($"classes/{W.ClassMath}/fees");
        fees.Data.GetArrayLength().ShouldBe(2);
        var effective = await W.Api.GetAsync($"classes/{W.ClassMath}/fees/effective?month={W.NextMonthStart:yyyy-MM-dd}");
        effective.Data.GetProperty("amount").GetDecimal().ShouldBe(650_000m);
        var current = await W.Api.GetAsync($"classes/{W.ClassMath}/fees/effective?month={W.MonthStart:yyyy-MM-dd}");
        current.Data.GetProperty("amount").GetDecimal().ShouldBe(TrungTamWorld.MathFee, "mức mới chỉ áp từ tháng của nó trở đi");
    }

    // ---- students ---------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Students_Post_Creates_Returns201_AndTheStudentIsReadableAsStudying()
    {
        var reply = await W.Api.PostAsync("students", new
        {
            fullName = "Bùi Quốc Khánh", birthDate = new DateOnly(2013, 3, 4), schoolClass = "6C",
            parentName = "Bùi Văn Phụ", parentPhone = "0944555666", note = (string?)null,
        });

        var id = reply.CreatedId;
        ShouldBeCreated(reply, $"/{id}");
        var detail = await W.Api.GetAsync($"students/{id}");
        detail.Data.GetProperty("status").GetString().ShouldBe("studying");
        detail.Data.GetProperty("parentPhone").GetString().ShouldBe("0944555666");
    }

    [Fact]
    public async Task Students_Post_WithTheRemovedSchoolNameField_IgnoresIt_AndTheResponseHasNoSchoolNameKey()
    {
        // Card students.md §1: không có trường `schoolName` (bỏ 23/11/2026, HS-BR-05); thân request gửi kèm thì bị bỏ qua.
        var reply = await W.Api.PostAsync("students", new { fullName = "Lưu Khánh Vy", schoolName = "THCS Cũ", schoolClass = "6D" });

        var id = reply.CreatedId;
        ShouldBeCreated(reply, $"/{id}");
        var detail = await W.Api.GetAsync($"students/{id}");
        detail.Status.ShouldBe(HttpStatusCode.OK, detail.Describe());
        detail.Data.TryGetProperty("schoolName", out _).ShouldBeFalse(detail.Describe());
        detail.Data.GetProperty("schoolClass").GetString().ShouldBe("6D");
        var list = await W.Api.GetAsync("students?pageSize=200");
        var items = list.Data.GetProperty("items").EnumerateArray().ToList();
        items.ShouldNotBeEmpty();
        items.Any(i => i.TryGetProperty("schoolName", out _)).ShouldBeFalse();
    }

    [Fact]
    public async Task Students_Put_ChangesTheProfile_Returns200_AndTheChangeIsReadable()
    {
        var version = await VersionOfAsync($"students/{W.StudentBinh}");

        var reply = await W.Api.PutAsync($"students/{W.StudentBinh}", new
        {
            fullName = "Trần Thị Bình", birthDate = new DateOnly(2011, 9, 1), schoolClass = "7A",
            parentName = (string?)null, parentPhone = "0955666777", note = "Đã đổi trường", status = "studying", version,
        });

        ShouldBeOkWithNullData(reply);
        var after = await W.Api.GetAsync($"students/{W.StudentBinh}");
        after.Data.GetProperty("schoolClass").GetString().ShouldBe("7A");
        after.Data.GetProperty("version").GetString().ShouldNotBe(version);
    }

    [Fact]
    public async Task Students_Put_ToOnHold_WithCloseEnrollments_Returns200_AndTheOpenEnrollmentsAreClosedInTheSameCall()
    {
        var version = await VersionOfAsync($"students/{W.StudentAn}");

        var reply = await W.Api.PutAsync($"students/{W.StudentAn}", new
        {
            fullName = "Nguyễn Văn An", birthDate = new DateOnly(2012, 5, 10), schoolClass = "6A",
            parentName = "Nguyễn Văn Bố", parentPhone = "0912345678", note = "Học sinh khá", status = "on_hold", version,
            closeEnrollments = true, enrollmentEndDate = W.Today,
        });

        ShouldBeOkWithNullData(reply);
        var open = await W.Api.GetAsync($"students/{W.StudentAn}/open-enrollments");
        open.Data.GetArrayLength().ShouldBe(0, "HS-BR-04: hai ghi danh đang mở phải được đóng cùng giao dịch với hồ sơ");
        (await W.Api.GetAsync($"enrollments/{W.EnrollmentAnMath}")).Data.GetProperty("status").GetString().ShouldBe("closed");
    }

    [Fact]
    public async Task Students_Delete_OfAStudentWithNoEnrollment_Returns200_AndItIsGone()
    {
        var reply = await W.Api.DeleteAsync($"students/{W.StudentLeft}");

        ShouldBeOkWithNullData(reply);
        (await W.Api.GetAsync($"students/{W.StudentLeft}")).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    // ---- enrollments ------------------------------------------------------------------------------------------------------------

    private async Task<Guid> NewStudentAsync(string name)
        => (await W.Api.PostAsync("students", new { fullName = name, birthDate = (DateOnly?)null, schoolClass = (string?)null, parentName = (string?)null, parentPhone = (string?)null, note = (string?)null })).CreatedId;

    [Fact]
    public async Task Enrollments_Post_EnrollsAnActiveStudent_Returns201_AndTheEnrollmentIsReadableAsOpen()
    {
        var student = await NewStudentAsync("Hồ Minh Tuấn");

        var reply = await W.Api.PostAsync("enrollments", new { studentId = student, classId = W.ClassMath, startDate = W.Today, endDate = (DateOnly?)null, note = "Vào giữa tháng" });

        var id = reply.CreatedId;
        ShouldBeCreated(reply, $"/{id}");
        var detail = await W.Api.GetAsync($"enrollments/{id}");
        detail.Data.GetProperty("status").GetString().ShouldBe("open");
        detail.Data.GetProperty("className").GetString().ShouldBe("Toán 6A");
    }

    [Fact]
    public async Task Enrollments_Put_RecordsTheExitDate_Returns200_AndTheEnrollmentBecomesClosed()
    {
        var version = await VersionOfAsync($"enrollments/{W.EnrollmentBinhMath}");

        var reply = await W.Api.PutAsync(
            $"enrollments/{W.EnrollmentBinhMath}",
            new { startDate = W.PreviousMonthStart, endDate = W.Today, note = "Nghỉ học", version });

        ShouldBeOkWithNullData(reply);
        var after = await W.Api.GetAsync($"enrollments/{W.EnrollmentBinhMath}");
        after.Data.GetProperty("status").GetString().ShouldBe("closed");
        after.Data.GetProperty("endDate").GetString().ShouldBe(W.Today.ToString("yyyy-MM-dd"));
    }

    [Fact]
    public async Task Enrollments_Delete_OfAnEnrollmentWithNoAttendanceOrReceivable_Returns200_AndItIsGone()
    {
        var student = await NewStudentAsync("Ngô Gia Huy");
        var created = await W.Api.PostAsync("enrollments", new { studentId = student, classId = W.ClassLiterature, startDate = W.Today, endDate = (DateOnly?)null, note = (string?)null });

        var reply = await W.Api.DeleteAsync($"enrollments/{created.CreatedId}");

        ShouldBeOkWithNullData(reply);
        (await W.Api.GetAsync($"enrollments/{created.CreatedId}")).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    // ---- attendance -------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Attendance_Post_SavesANewSession_Returns201_WithALocationOnTheSheet_AndTheSheetShowsIt()
    {
        var reply = await W.Api.PostAsync("attendance", new
        {
            classId = W.ClassLiterature,
            sessionDate = W.Today,
            note = "Buổi ôn tập",
            rows = new[] { new { enrollmentId = W.EnrollmentAnLiterature, status = "present", note = (string?)null } },
        });

        var sessionId = reply.CreatedId;
        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        reply.Response.Headers.Location!.ToString().ShouldContain($"classId={W.ClassLiterature}");
        var sheet = await W.Api.GetAsync($"attendance?classId={W.ClassLiterature}&sessionDate={W.Today:yyyy-MM-dd}");
        sheet.Data.GetProperty("sessionId").GetString().ShouldBe(sessionId.ToString());
        sheet.Data.GetProperty("summary").GetProperty("present").GetInt32().ShouldBe(1);
    }

    [Fact]
    public async Task Attendance_Post_ForASessionThatAlreadyExists_Is409_ConcurrencyConflict_NotASecondSession()
    {
        var reply = await W.Api.PostAsync("attendance", new
        {
            classId = W.ClassMath,
            sessionDate = W.Today,
            note = (string?)null,
            rows = new[]
            {
                new { enrollmentId = W.EnrollmentAnMath, status = "present", note = (string?)null },
                new { enrollmentId = W.EnrollmentBinhMath, status = "present", note = (string?)null },
            },
        });

        reply.Status.ShouldBe(HttpStatusCode.Conflict, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.CONCURRENCY.CONFLICT");
    }

    [Fact]
    public async Task Attendance_Put_ChangesTheStatuses_Returns200_AndTheSheetShowsTheNewSummary()
    {
        var sheet = await W.Api.GetAsync($"attendance?classId={W.ClassMath}&sessionDate={W.Today:yyyy-MM-dd}");
        var version = sheet.Data.GetProperty("version").GetString();

        var reply = await W.Api.PutAsync($"attendance/{W.SessionMathToday}", new
        {
            note = "Sửa lại",
            rows = new[]
            {
                new { enrollmentId = W.EnrollmentAnMath, status = "unexcused", note = (string?)"Đến muộn" },
                new { enrollmentId = W.EnrollmentBinhMath, status = "present", note = (string?)null },
            },
            version,
        });

        ShouldBeOkWithNullData(reply);
        var summary = (await W.Api.GetAsync($"attendance?classId={W.ClassMath}&sessionDate={W.Today:yyyy-MM-dd}")).Data.GetProperty("summary");
        summary.GetProperty("present").GetInt32().ShouldBe(1);
        summary.GetProperty("unexcused").GetInt32().ShouldBe(1);
        summary.GetProperty("excused").GetInt32().ShouldBe(0);
    }

    // ---- receivables ------------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Receivables_PostMonthly_ForTheNextMonth_Returns200_AndCreatesOneReceivablePerOpenEnrollment()
    {
        var reply = await W.Api.PostAsync("receivables/monthly", new { month = W.NextMonthStart, classId = (Guid?)null });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("createdCount").GetInt32().ShouldBe(3, "ba ghi danh đang mở (An-Toán, Bình-Toán, An-Văn); Bình-Văn đã đóng");
        reply.Data.GetProperty("existingCount").GetInt32().ShouldBe(0);
        reply.Data.GetProperty("skippedClasses").GetArrayLength().ShouldBe(0);
        (await W.Api.GetAsync($"receivables?month={W.NextMonthStart:yyyy-MM-dd}")).Data.GetProperty("totalCount").GetInt32().ShouldBe(3);
    }

    [Fact]
    public async Task Receivables_PostMonthly_RunTwice_CreatesNothingTheSecondTime()
    {
        (await W.Api.PostAsync("receivables/monthly", new { month = W.NextMonthStart, classId = (Guid?)null })).Status.ShouldBe(HttpStatusCode.OK);

        var reply = await W.Api.PostAsync("receivables/monthly", new { month = W.NextMonthStart, classId = (Guid?)null });

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("createdCount").GetInt32().ShouldBe(0);
        reply.Data.GetProperty("existingCount").GetInt32().ShouldBe(3);
    }

    [Fact]
    public async Task Receivables_Put_ChangesTheAmountOfOneReceivable_Returns200_AndTheRemainingFollows()
    {
        var version = await VersionOfAsync($"receivables/{W.ReceivableAnMathCurrent}");

        var reply = await W.Api.PutAsync(
            $"receivables/{W.ReceivableAnMathCurrent}",
            new { amount = 450_000m, reason = "Giảm học phí tháng này", version });

        ShouldBeOkWithNullData(reply);
        var after = await W.Api.GetAsync($"receivables/{W.ReceivableAnMathCurrent}");
        after.Data.GetProperty("amount").GetDecimal().ShouldBe(450_000m);
        after.Data.GetProperty("remaining").GetDecimal().ShouldBe(450_000m - TrungTamWorld.AnMathPartialPaid);
    }

    [Fact]
    public async Task Receivables_Delete_OfAReceivableWithNoPayment_Returns200_AndItIsGone()
    {
        var reply = await W.Api.DeleteAsync($"receivables/{W.ReceivableAnLiteratureCurrent}");

        ShouldBeOkWithNullData(reply);
        (await W.Api.GetAsync($"receivables/{W.ReceivableAnLiteratureCurrent}")).Status.ShouldBe(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Receivables_PostPayment_RecordsACashPayment_Returns201_AndTheReceivableBecomesPartial()
    {
        var reply = await W.Api.PostAsync(
            $"receivables/{W.ReceivableAnLiteratureCurrent}/payments",
            new { amount = 100_000m, paidDate = W.Today, source = "cash", note = "Thu tại quầy" });

        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        reply.Response.Headers.Location!.ToString().ShouldEndWith($"/{W.ReceivableAnLiteratureCurrent}/payments");
        reply.Data.GetProperty("status").GetString().ShouldBe("partial");
        reply.Data.GetProperty("remaining").GetDecimal().ShouldBe(TrungTamWorld.LiteratureFee - 100_000m);
        (await W.Api.GetAsync($"receivables/{W.ReceivableAnLiteratureCurrent}/payments")).Data.GetArrayLength().ShouldBe(1);
    }

    [Fact]
    public async Task Receivables_PostMarkPaid_WritesAnAdjustmentForTheRemainder_Returns201_AndTheReceivableIsPaid()
    {
        var reply = await W.Api.PostAsync($"receivables/{W.ReceivableAnMathCurrent}/mark-paid", new { reason = "Phụ huynh chuyển khoản trực tiếp" });

        reply.Status.ShouldBe(HttpStatusCode.Created, reply.Describe());
        reply.Data.GetProperty("status").GetString().ShouldBe("paid");
        reply.Data.GetProperty("remaining").GetDecimal().ShouldBe(0m);
        var payments = await W.Api.GetAsync($"receivables/{W.ReceivableAnMathCurrent}/payments");
        payments.Data.GetArrayLength().ShouldBe(2);
        payments.Data.EnumerateArray().Select(p => p.GetProperty("source").GetString()).ShouldContain("adjustment");
    }

    [Fact]
    public async Task Receivables_PostCancelPayment_Returns200_AndTheReceivableGoesBackToUnpaid()
    {
        var reply = await W.Api.PostAsync(
            $"receivables/{W.ReceivableAnMathCurrent}/payments/{W.PaymentAnMathCurrent}/cancel", new { reason = "Ghi nhầm số tiền" });

        ShouldBeOkWithNullData(reply);
        var after = await W.Api.GetAsync($"receivables/{W.ReceivableAnMathCurrent}");
        after.Data.GetProperty("status").GetString().ShouldBe("unpaid");
        after.Data.GetProperty("paid").GetDecimal().ShouldBe(0m);
        (await W.Api.GetAsync($"receivables/{W.ReceivableAnMathCurrent}/payments")).Data.GetArrayLength().ShouldBe(0);
    }

    // ---- Ca lỗi nghiệp vụ trả ĐÚNG mã (không 500) — chỗ ghi nhánh lỗi hay bị bỏ -----------------------------------------------

    [Fact]
    public async Task Subjects_Delete_OfASubjectInUse_Is422_BusinessRule_NotA500()
    {
        var reply = await W.Api.DeleteAsync($"subjects/{W.SubjectMath}");

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("TRUNGTAM.SUBJECT.IN_USE");
    }

    [Fact]
    public async Task Classes_Delete_OfAClassWithEnrollments_Is422_BusinessRule_NotA500()
    {
        var reply = await W.Api.DeleteAsync($"classes/{W.ClassMath}");

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("TRUNGTAM.CLASS.IN_USE");
    }

    [Fact]
    public async Task Students_Put_WithAStaleVersion_Is409_ConcurrencyConflict()
    {
        var reply = await W.Api.PutAsync($"students/{W.StudentBinh}", new
        {
            fullName = "Trần Thị Bình", birthDate = (DateOnly?)null, schoolClass = (string?)null,
            parentName = (string?)null, parentPhone = (string?)null, note = (string?)null, status = "studying", version = "1",
        });

        reply.Status.ShouldBe(HttpStatusCode.Conflict, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.CONCURRENCY.CONFLICT");
    }

    [Fact]
    public async Task Receivables_PostPayment_AboveTheRemainder_Is422_BusinessRule_AndNothingIsRecorded()
    {
        var reply = await W.Api.PostAsync(
            $"receivables/{W.ReceivableAnMathCurrent}/payments",
            new { amount = TrungTamWorld.MathFee, paidDate = W.Today, source = "cash", note = (string?)null });

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("TRUNGTAM.PAYMENT.AMOUNT_EXCEEDS_REMAINING");
        (await W.Api.GetAsync($"receivables/{W.ReceivableAnMathCurrent}/payments")).Data.GetArrayLength().ShouldBe(1);
    }

    [Fact]
    public async Task Receivables_PostMonthly_BeyondTheNextMonth_Is422_BusinessRule()
    {
        var reply = await W.Api.PostAsync("receivables/monthly", new { month = W.NextMonthStart.AddMonths(1), classId = (Guid?)null });

        reply.Status.ShouldBe(HttpStatusCode.UnprocessableEntity, reply.Describe());
        reply.ErrorCode.ShouldBe("TRUNGTAM.RECEIVABLE.MONTH_TOO_FAR");
    }
}
