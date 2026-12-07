using System.Net;
using System.Text.Json;
using CoreAndSkill.Tests.Shared;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.TrungTam.IntegrationTests;

// Dữ liệu CÓ QUAN HỆ thật cho mọi test của hai lớp trong thư mục này. Một host + một lần gieo cho cả lớp test ĐỌC (không test nào ghi) —
// lớp test GHI gieo lại cho từng test (TrungTamWriteEndpointsTests).
public sealed class TrungTamReadFixture : IAsyncLifetime
{
    private readonly TrungTamTestHost _host;

    public TrungTamReadFixture(PostgresFixture db) => _host = new TrungTamTestHost(db);

    internal TrungTamWorld World { get; private set; } = null!;

    public async Task InitializeAsync() => World = await _host.CreateWorldAsync();

    public async Task DisposeAsync() => await _host.DisposeAsync();
}

// Mọi endpoint ĐỌC của module trung-tam, gọi THẬT qua HTTP (cookie phiên thật, pipeline thật, PostgreSQL thật) trên dữ liệu có quan hệ.
// Lý do tồn tại: test cũ chạy trên danh sách rỗng nên không thấy câu LINQ nạp môn dạy của giáo viên không dịch được sang SQL (chỉ nổ khi CÓ giáo viên),
// và e2e FE dùng API giả nên không thấy FE gửi `sortBy` ngoài allowlist. Ở đây mỗi tham số FE thực sự gửi, mỗi giá trị `sortBy` của allowlist, mỗi bộ lọc
// chính đều được gọi và phải ra 2xx, đúng hình envelope, ĐÚNG số dòng của dữ liệu gieo — một danh sách trả rỗng cũng là lỗi (xanh vì lý do sai).
//
// Cần Docker daemon (PostgresFixture). Máy không có: `--filter "Category!=RequiresDocker"`.
[Trait("Category", "RequiresDocker")]
[Collection(PostgresCollection.Name)]
public sealed class TrungTamReadEndpointsTests(TrungTamReadFixture fixture) : IClassFixture<TrungTamReadFixture>
{
    private TrungTamWorld W => fixture.World;

    // ---- Bảng ca ĐỌC -----------------------------------------------------------------------------------------------

    // Mỗi ca: đường dẫn (tương đối với /api/v1/trung-tam/) và phép kiểm riêng trên `data`. Phép kiểm chung (200, envelope success) chạy cho mọi ca.
    private sealed record ReadCase(string Name, Func<TrungTamWorld, string> Path, Action<TrungTamWorld, JsonElement> Check);

    public static TheoryData<string> CaseNames
    {
        get
        {
            var data = new TheoryData<string>();
            foreach (var c in Cases)
                data.Add(c.Name);
            return data;
        }
    }

    // `Items(n)`: danh sách phân trang đúng n dòng, totalCount = n.
    private static Action<TrungTamWorld, JsonElement> Items(int count, params string[] requiredKeys)
        => (world, data) =>
        {
            data.GetProperty("items").GetArrayLength().ShouldBe(count, $"data = {data}");
            data.GetProperty("totalCount").GetInt32().ShouldBe(count);
            foreach (var item in data.GetProperty("items").EnumerateArray())
            {
                foreach (var key in requiredKeys)
                    item.TryGetProperty(key, out _).ShouldBeTrue($"dòng thiếu khoá '{key}': {item}");
            }
        };

    private static Action<TrungTamWorld, JsonElement> Array(int count, params string[] requiredKeys)
        => (world, data) =>
        {
            data.ValueKind.ShouldBe(JsonValueKind.Array);
            data.GetArrayLength().ShouldBe(count, $"data = {data}");
            foreach (var item in data.EnumerateArray())
            {
                foreach (var key in requiredKeys)
                    item.TryGetProperty(key, out _).ShouldBeTrue($"phần tử thiếu khoá '{key}': {item}");
            }
        };

    private static readonly string[] StudentKeys = ["id", "fullName", "status", "version"];
    private static readonly string[] TeacherKeys = ["id", "fullName", "status", "subjects", "version"];
    private static readonly string[] SubjectKeys = ["id", "name", "version"];
    private static readonly string[] ClassKeys = ["id", "name", "subjectId", "subjectName", "startDate", "schedules", "version"];
    private static readonly string[] EnrollmentKeys = ["id", "studentId", "studentName", "classId", "className", "startDate", "status", "version"];
    private static readonly string[] ReceivableKeys =
        ["id", "enrollmentId", "studentId", "studentName", "classId", "className", "billingMonth", "amount", "paid", "remaining", "status", "referenceCode", "paymentCount", "version"];

    // Khai SAU các mảng khoá ở trên: trường static khởi tạo theo thứ tự văn bản, BuildCases đọc chúng.
    private static readonly List<ReadCase> Cases = BuildCases();

    private static List<ReadCase> BuildCases()
    {
        var cases = new List<ReadCase>();
        void Add(string name, Func<TrungTamWorld, string> path, Action<TrungTamWorld, JsonElement> check)
            => cases.Add(new ReadCase(name, path, check));

        // ---- subjects (4 môn) -------------------------------------------------------------------------------------------------
        Add("subjects: FE list (page,pageSize,sortBy=name,sortDescending=false)", _ => "subjects?page=1&pageSize=20&sortBy=name&sortDescending=false", Items(4, SubjectKeys));
        Add("subjects: FE lookup (pageSize=200,sortBy=name)", _ => "subjects?page=1&pageSize=200&sortBy=name", Items(4, SubjectKeys));
        Add("subjects: sortBy=name&sortDescending=true", _ => "subjects?sortBy=name&sortDescending=true", Items(4, SubjectKeys));
        Add("subjects: không sortBy (mặc định)", _ => "subjects", Items(4, SubjectKeys));
        Add("subjects: searchText khớp 1 môn", _ => "subjects?searchText=Toan", Items(1, SubjectKeys));
        Add("subjects: searchText không khớp → rỗng hợp lệ", _ => "subjects?searchText=khong-co-mon-nay", Items(0));
        Add("subjects: detail", w => $"subjects/{w.SubjectMath}", (_, d) => d.GetProperty("name").GetString().ShouldBe("Toán"));

        // ---- teachers (3 giáo viên: 2 đang dạy, 1 đã nghỉ) — chỗ lỗi 500 nạp môn dạy ---------------------------------------------
        Add("teachers: FE list (sortBy=fullName)", _ => "teachers?page=1&pageSize=20&sortBy=fullName&sortDescending=false", Items(3, TeacherKeys));
        Add("teachers: sortBy=fullName&sortDescending=true", _ => "teachers?sortBy=fullName&sortDescending=true", Items(3, TeacherKeys));
        Add("teachers: không sortBy (mặc định)", _ => "teachers", Items(3, TeacherKeys));
        Add("teachers: FE lookup của màn Lớp (status=active, pageSize=200) — sortBy đúng hợp đồng = fullName", _ => "teachers?page=1&pageSize=200&sortBy=fullName&status=active", Items(2, TeacherKeys));
        Add("teachers: status=inactive", _ => "teachers?status=inactive", Items(1, TeacherKeys));
        Add("teachers: status=active,inactive", _ => "teachers?status=active,inactive", Items(3, TeacherKeys));
        Add("teachers: searchText không dấu 'duc' khớp 'Phạm Minh Đức'", _ => "teachers?searchText=duc", Items(1, TeacherKeys));
        Add("teachers: pageSize=1&page=2 — một dòng, tổng vẫn 3", _ => "teachers?page=2&pageSize=1&sortBy=fullName", (_, d) =>
        {
            d.GetProperty("items").GetArrayLength().ShouldBe(1);
            d.GetProperty("totalCount").GetInt32().ShouldBe(3);
        });
        Add("teachers: detail kèm 2 môn dạy", w => $"teachers/{w.TeacherMathEnglish}", (w, d) =>
        {
            d.GetProperty("fullName").GetString().ShouldBe("Phạm Minh Đức");
            var subjects = d.GetProperty("subjects").EnumerateArray().Select(s => s.GetProperty("id").GetString()).ToList();
            subjects.Count.ShouldBe(2);
            subjects.ShouldContain(w.SubjectMath.ToString());
            subjects.ShouldContain(w.SubjectEnglish.ToString());
        });
        Add("teachers: detail giáo viên đã nghỉ", w => $"teachers/{w.TeacherInactive}", (_, d) => d.GetProperty("status").GetString().ShouldBe("inactive"));

        // ---- classes (2 lớp, có giáo viên + môn + lịch) ----------------------------------------------------------------------
        Add("classes: FE list (sortBy=name)", _ => "classes?page=1&pageSize=20&sortBy=name&sortDescending=false", Items(2, ClassKeys));
        Add("classes: sortBy=startDate", _ => "classes?sortBy=startDate", Items(2, ClassKeys));
        Add("classes: sortBy=startDate&sortDescending=true", _ => "classes?sortBy=startDate&sortDescending=true", Items(2, ClassKeys));
        Add("classes: sortBy=name&sortDescending=true", _ => "classes?sortBy=name&sortDescending=true", Items(2, ClassKeys));
        Add("classes: FE lookup của màn Ghi danh (pageSize=200,sortBy=name)", _ => "classes?page=1&pageSize=200&sortBy=name", Items(2, ClassKeys));
        Add("classes: không sortBy (mặc định)", _ => "classes", Items(2, ClassKeys));
        Add("classes: searchText 'toan'", _ => "classes?searchText=toan", Items(1, ClassKeys));
        Add("classes: detail kèm giáo viên, môn, 2 dòng lịch", w => $"classes/{w.ClassMath}", (w, d) =>
        {
            d.GetProperty("name").GetString().ShouldBe("Toán 6A");
            d.GetProperty("subjectId").GetString().ShouldBe(w.SubjectMath.ToString());
            d.GetProperty("teacherId").GetString().ShouldBe(w.TeacherMathEnglish.ToString());
            d.GetProperty("teacherName").GetString().ShouldBe("Phạm Minh Đức");
            d.GetProperty("schedules").GetArrayLength().ShouldBe(2);
        });
        Add("classes: detail lớp không lịch", w => $"classes/{w.ClassLiterature}", (_, d) => d.GetProperty("schedules").GetArrayLength().ShouldBe(0));
        Add("classes: fees (mức học phí đã đặt)", w => $"classes/{w.ClassMath}/fees", (w, d) =>
        {
            d.ValueKind.ShouldBe(JsonValueKind.Array);
            d.GetArrayLength().ShouldBe(1);
            d[0].GetProperty("amount").GetDecimal().ShouldBe(TrungTamWorld.MathFee);
        });
        Add("classes: fees/effective tháng này (kế thừa mức đầu)", w => $"classes/{w.ClassMath}/fees/effective?month={w.MonthStart:yyyy-MM-dd}", (_, d) =>
            d.GetProperty("amount").GetDecimal().ShouldBe(TrungTamWorld.MathFee));

        // ---- students (4: 2 đang học, 1 bảo lưu, 1 nghỉ) ---------------------------------------------------------------------
        Add("students: FE list (sortBy=fullName)", _ => "students?page=1&pageSize=20&sortBy=fullName&sortDescending=false", Items(4, StudentKeys));
        Add("students: sortBy=fullName&sortDescending=true", _ => "students?sortBy=fullName&sortDescending=true", Items(4, StudentKeys));
        Add("students: sortBy=birthDate", _ => "students?sortBy=birthDate", Items(4, StudentKeys));
        Add("students: sortBy=birthDate&sortDescending=true", _ => "students?sortBy=birthDate&sortDescending=true", Items(4, StudentKeys));
        Add("students: FE lookup của màn Ghi danh (pageSize, sortBy=fullName, searchText)", _ => "students?page=1&pageSize=20&sortBy=fullName&searchText=Nguy", Items(1, StudentKeys));
        Add("students: không sortBy (mặc định)", _ => "students", Items(4, StudentKeys));
        Add("students: status=studying", _ => "students?status=studying", Items(2, StudentKeys));
        Add("students: status=on_hold", _ => "students?status=on_hold", Items(1, StudentKeys));
        Add("students: status=left", _ => "students?status=left", Items(1, StudentKeys));
        Add("students: status=studying,on_hold", _ => "students?status=studying,on_hold", Items(3, StudentKeys));
        Add("students: searchText không dấu 'nguyen van an'", _ => "students?searchText=nguyen%20van%20an", Items(1, StudentKeys));
        Add("students: searchText có dấu 'Trần'", _ => "students?searchText=Tr%E1%BA%A7n", Items(1, StudentKeys));
        Add("students: detail", w => $"students/{w.StudentAn}", (_, d) =>
        {
            d.GetProperty("fullName").GetString().ShouldBe("Nguyễn Văn An");
            d.GetProperty("status").GetString().ShouldBe("studying");
            d.GetProperty("birthDate").GetString().ShouldBe("2012-05-10");
        });
        Add("students: open-enrollments của học sinh có 2 ghi danh mở", w => $"students/{w.StudentAn}/open-enrollments", Array(2, "id", "classId", "className", "startDate"));
        Add("students: open-enrollments không tính ghi danh đã đóng (Bình: chỉ Toán)", w => $"students/{w.StudentBinh}/open-enrollments", Array(1, "id", "classId", "className", "startDate"));
        Add("students: open-enrollments của học sinh chưa ghi danh → rỗng hợp lệ", w => $"students/{w.StudentLeft}/open-enrollments", Array(0));

        // ---- enrollments (4: 3 mở, 1 đã đóng) ---------------------------------------------------------------------------------
        Add("enrollments: FE list (mặc định startDate giảm dần)", _ => "enrollments?page=1&pageSize=20&sortBy=startDate&sortDescending=true", Items(4, EnrollmentKeys));
        Add("enrollments: sortBy=studentName", _ => "enrollments?sortBy=studentName", Items(4, EnrollmentKeys));
        Add("enrollments: sortBy=studentName&sortDescending=true", _ => "enrollments?sortBy=studentName&sortDescending=true", Items(4, EnrollmentKeys));
        Add("enrollments: sortBy=className", _ => "enrollments?sortBy=className", Items(4, EnrollmentKeys));
        Add("enrollments: sortBy=startDate", _ => "enrollments?sortBy=startDate", Items(4, EnrollmentKeys));
        Add("enrollments: không sortBy", _ => "enrollments", Items(4, EnrollmentKeys));
        Add("enrollments: lọc classId (liên kết từ chi tiết lớp)", w => $"enrollments?classId={w.ClassMath}", Items(2, EnrollmentKeys));
        Add("enrollments: lọc studentId", w => $"enrollments?studentId={w.StudentAn}", Items(2, EnrollmentKeys));
        Add("enrollments: lọc classId + studentId", w => $"enrollments?classId={w.ClassLiterature}&studentId={w.StudentBinh}", Items(1, EnrollmentKeys));
        Add("enrollments: searchText không dấu (Bình có 2 ghi danh)", _ => "enrollments?searchText=binh", Items(2, EnrollmentKeys));
        Add("enrollments: detail", w => $"enrollments/{w.EnrollmentAnMath}", (w, d) =>
        {
            d.GetProperty("studentId").GetString().ShouldBe(w.StudentAn.ToString());
            d.GetProperty("classId").GetString().ShouldBe(w.ClassMath.ToString());
            d.GetProperty("status").GetString().ShouldBe("open");
        });
        Add("enrollments: detail ghi danh đã đóng", w => $"enrollments/{w.EnrollmentBinhLiteratureClosed}", (_, d) => d.GetProperty("status").GetString().ShouldBe("closed"));
        Add("enrollments: student-options (FE: searchText + limit)", _ => "enrollments/student-options?searchText=Nguy&limit=20", Array(1, "id", "fullName"));
        Add("enrollments: student-options chỉ liệt kê học sinh đang học", _ => "enrollments/student-options", Array(2, "id", "fullName"));

        // ---- attendance --------------------------------------------------------------------------------------------------------
        Add("attendance: class-options", _ => "attendance/class-options", Array(2, "id", "name", "subjectName", "startDate", "schedules"));
        Add("attendance: bảng điểm danh buổi đã lưu (lớp Toán, hôm nay)", w => $"attendance?classId={w.ClassMath}&sessionDate={w.Today:yyyy-MM-dd}", (w, d) =>
        {
            d.GetProperty("sessionId").GetString().ShouldBe(w.SessionMathToday.ToString());
            d.GetProperty("rows").GetArrayLength().ShouldBe(2);
            var summary = d.GetProperty("summary");
            summary.GetProperty("total").GetInt32().ShouldBe(2);
            summary.GetProperty("present").GetInt32().ShouldBe(1);
            summary.GetProperty("excused").GetInt32().ShouldBe(1);
            summary.GetProperty("unexcused").GetInt32().ShouldBe(0);
            summary.GetProperty("unmarked").GetInt32().ShouldBe(0);
        });
        Add("attendance: bảng chưa có buổi (lớp Văn, hôm nay) — sessionId null, 1 học sinh hiệu lực", w => $"attendance?classId={w.ClassLiterature}&sessionDate={w.Today:yyyy-MM-dd}", (_, d) =>
        {
            d.GetProperty("sessionId").ValueKind.ShouldBe(JsonValueKind.Null);
            d.GetProperty("rows").GetArrayLength().ShouldBe(1);
            d.GetProperty("summary").GetProperty("unmarked").GetInt32().ShouldBe(1);
        });
        Add("attendance: bảng buổi hôm qua", w => $"attendance?classId={w.ClassMath}&sessionDate={w.Today.AddDays(-1):yyyy-MM-dd}", (w, d) =>
            d.GetProperty("sessionId").GetString().ShouldBe(w.SessionMathYesterday.ToString()));

        // ---- receivables (7 khoản: 3 tháng này, 4 tháng trước) ----------------------------------------------------------------
        Add("receivables: FE list (mặc định billingMonth giảm dần)", _ => "receivables?page=1&pageSize=20&sortBy=billingMonth&sortDescending=true", Items(7, ReceivableKeys));
        Add("receivables: sortBy=student", _ => "receivables?sortBy=student", Items(7, ReceivableKeys));
        Add("receivables: sortBy=student&sortDescending=true", _ => "receivables?sortBy=student&sortDescending=true", Items(7, ReceivableKeys));
        Add("receivables: sortBy=billingMonth", _ => "receivables?sortBy=billingMonth", Items(7, ReceivableKeys));
        Add("receivables: sortBy=amount", _ => "receivables?sortBy=amount", Items(7, ReceivableKeys));
        Add("receivables: sortBy=amount&sortDescending=true", _ => "receivables?sortBy=amount&sortDescending=true", Items(7, ReceivableKeys));
        Add("receivables: sortBy=remaining", _ => "receivables?sortBy=remaining", Items(7, ReceivableKeys));
        Add("receivables: sortBy=remaining&sortDescending=true", _ => "receivables?sortBy=remaining&sortDescending=true", Items(7, ReceivableKeys));
        Add("receivables: không sortBy", _ => "receivables", Items(7, ReceivableKeys));
        Add("receivables: lọc month tháng này", w => $"receivables?month={w.MonthStart:yyyy-MM-dd}", Items(3, ReceivableKeys));
        Add("receivables: lọc month tháng trước", w => $"receivables?month={w.PreviousMonthStart:yyyy-MM-dd}", Items(4, ReceivableKeys));
        Add("receivables: lọc classId", w => $"receivables?classId={w.ClassLiterature}", Items(3, ReceivableKeys));
        Add("receivables: lọc studentId", w => $"receivables?studentId={w.StudentBinh}", Items(3, ReceivableKeys));
        Add("receivables: status=unpaid", _ => "receivables?status=unpaid", Items(5, ReceivableKeys));
        Add("receivables: status=partial", _ => "receivables?status=partial", Items(1, ReceivableKeys));
        Add("receivables: status=paid", _ => "receivables?status=paid", Items(1, ReceivableKeys));
        Add("receivables: status=unpaid,partial", _ => "receivables?status=unpaid,partial", Items(6, ReceivableKeys));
        Add("receivables: month+classId+status", w => $"receivables?month={w.MonthStart:yyyy-MM-dd}&classId={w.ClassMath}&status=partial", Items(1, ReceivableKeys));
        Add("receivables: searchText tên học sinh không dấu (An có 4 khoản)", _ => "receivables?searchText=nguyen%20van%20an", Items(4, ReceivableKeys));
        Add("receivables: totals không lọc", _ => "receivables/totals", (_, d) =>
        {
            d.GetProperty("count").GetInt32().ShouldBe(7);
            d.GetProperty("amount").GetDecimal().ShouldBe(3_200_000m);
            d.GetProperty("paid").GetDecimal().ShouldBe(700_000m, "giao dịch đã huỷ không được tính vào tổng đã thu");
            d.GetProperty("remaining").GetDecimal().ShouldBe(2_500_000m);
        });
        Add("receivables: totals tháng này", w => $"receivables/totals?month={w.MonthStart:yyyy-MM-dd}", (_, d) =>
        {
            d.GetProperty("count").GetInt32().ShouldBe(3);
            d.GetProperty("amount").GetDecimal().ShouldBe(1_400_000m);
            d.GetProperty("paid").GetDecimal().ShouldBe(700_000m);
            d.GetProperty("remaining").GetDecimal().ShouldBe(700_000m);
        });
        Add("receivables: totals lọc status+classId", w => $"receivables/totals?classId={w.ClassMath}&status=unpaid", (_, d) => d.GetProperty("count").GetInt32().ShouldBe(2));
        Add("receivables: class-options", _ => "receivables/class-options", Array(2, "id", "name", "subjectName"));
        Add("receivables: student-options (FE: searchText + limit)", _ => "receivables/student-options?searchText=Nguy&limit=20", Array(1, "id", "fullName"));
        Add("receivables: student-options mọi trạng thái học sinh", _ => "receivables/student-options", Array(4, "id", "fullName"));
        Add("receivables: detail khoản thu một phần", w => $"receivables/{w.ReceivableAnMathCurrent}", (w, d) =>
        {
            d.GetProperty("status").GetString().ShouldBe("partial");
            d.GetProperty("amount").GetDecimal().ShouldBe(TrungTamWorld.MathFee);
            d.GetProperty("paid").GetDecimal().ShouldBe(TrungTamWorld.AnMathPartialPaid);
            d.GetProperty("remaining").GetDecimal().ShouldBe(TrungTamWorld.MathFee - TrungTamWorld.AnMathPartialPaid);
            d.GetProperty("paymentCount").GetInt32().ShouldBe(1);
        });
        Add("receivables: detail khoản có giao dịch đã huỷ — không tính", w => $"receivables/{w.ReceivableAnMathPrevious}", (_, d) =>
        {
            d.GetProperty("status").GetString().ShouldBe("unpaid");
            d.GetProperty("paid").GetDecimal().ShouldBe(0m);
            d.GetProperty("paymentCount").GetInt32().ShouldBe(0);
        });
        Add("receivables: payments của khoản thu một phần", w => $"receivables/{w.ReceivableAnMathCurrent}/payments", (w, d) =>
        {
            d.ValueKind.ShouldBe(JsonValueKind.Array);
            d.GetArrayLength().ShouldBe(1);
            d[0].GetProperty("id").GetString().ShouldBe(w.PaymentAnMathCurrent.ToString());
            d[0].GetProperty("source").GetString().ShouldBe("cash");
            d[0].GetProperty("paidDate").GetString().ShouldBe(w.Today.ToString("yyyy-MM-dd"));
        });
        Add("receivables: payments của khoản đã đóng đủ bằng 'đánh dấu đã thanh toán'", w => $"receivables/{w.ReceivableBinhMathCurrent}/payments", (_, d) =>
        {
            d.GetArrayLength().ShouldBe(1);
            d[0].GetProperty("source").GetString().ShouldBe("adjustment");
        });
        Add("receivables: payments không liệt kê giao dịch đã huỷ", w => $"receivables/{w.ReceivableAnMathPrevious}/payments", Array(0));

        return cases;
    }

    // ---- Phép kiểm chung cho mọi ca đọc --------------------------------------------------------------------------------------

    [Theory]
    [MemberData(nameof(CaseNames))]
    public async Task Get_WithTheParametersTheFrontendSends_Is200_WithASuccessEnvelope_AndTheSeededRows(string caseName)
    {
        var c = Cases.Single(x => x.Name == caseName);
        var path = c.Path(W);

        var reply = await W.Api.GetAsync(path);

        reply.Status.ShouldBe(HttpStatusCode.OK, $"GET {path} → {reply.Describe()}");
        reply.Response.Content.Headers.ContentType!.MediaType.ShouldBe("application/json");
        reply.Envelope.GetProperty("success").GetBoolean().ShouldBeTrue(reply.Describe());
        reply.Envelope.GetProperty("traceId").GetString().ShouldNotBeNullOrWhiteSpace();
        c.Check(W, reply.Data);
    }

    [Fact]
    public void TheCaseTable_HasUniqueNames_SoEachTheoryRowRunsExactlyOneCase()
    {
        Cases.Select(c => c.Name).ShouldBeUnique();
        Cases.Count.ShouldBeGreaterThan(80, "bảng ca phải phủ mọi endpoint đọc và mọi giá trị sortBy — rỗng/ít hơn là xanh giả");
    }

    // ---- Chiều sắp xếp: giảm dần là đảo của tăng dần (chỉ với khoá không trùng giá trị) ---------------------------------------

    [Theory]
    [InlineData("subjects", "name")]
    [InlineData("teachers", "fullName")]
    [InlineData("classes", "name")]
    [InlineData("students", "fullName")]
    public async Task SortDescending_IsTheExactReverseOfAscending_ForAUniqueKey(string resource, string sortBy)
    {
        var ascending = await W.Api.GetAsync($"{resource}?sortBy={sortBy}&sortDescending=false");
        var descending = await W.Api.GetAsync($"{resource}?sortBy={sortBy}&sortDescending=true");

        ascending.Status.ShouldBe(HttpStatusCode.OK, ascending.Describe());
        descending.Status.ShouldBe(HttpStatusCode.OK, descending.Describe());
        var up = ascending.Data.GetProperty("items").EnumerateArray().Select(i => (i.TryGetProperty("id", out var id) ? id : i.GetProperty("classId")).GetString()).ToList();
        var down = descending.Data.GetProperty("items").EnumerateArray().Select(i => (i.TryGetProperty("id", out var id) ? id : i.GetProperty("classId")).GetString()).ToList();
        up.Count.ShouldBeGreaterThan(1, "một dòng thì đảo thứ tự không chứng minh gì");
        down.ShouldBe(up.AsEnumerable().Reverse().ToList());
    }

    [Fact]
    public async Task SortByFullName_UsesVietnameseCollation_SoDiacriticsDoNotSortAfterZ()
    {
        // 'Âu Dương Nghỉ' phải đứng trước 'Đỗ Thị Hạnh' và 'Phạm Minh Đức' theo bảng chữ cái tiếng Việt (collation core.vi_vn), không theo mã ký tự.
        var reply = await W.Api.GetAsync("teachers?sortBy=fullName&sortDescending=false");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("items").EnumerateArray().Select(i => i.GetProperty("fullName").GetString())
            .ShouldBe(["Âu Dương Nghỉ", "Đỗ Thị Hạnh", "Phạm Minh Đức"]);
    }

    // ---- Phân trang -----------------------------------------------------------------------------------------------------------

    [Fact]
    public async Task Paging_PageBeyondTheLastPage_IsAnEmptyPage_NotAnError()
    {
        var reply = await W.Api.GetAsync("students?page=99&pageSize=20");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("items").GetArrayLength().ShouldBe(0);
        reply.Data.GetProperty("totalCount").GetInt32().ShouldBe(4);
    }

    [Fact]
    public async Task Paging_TheUpperBoundOfPageSize_Is200_AndAccepted()
    {
        var reply = await W.Api.GetAsync("students?page=1&pageSize=200");

        reply.Status.ShouldBe(HttpStatusCode.OK, reply.Describe());
        reply.Data.GetProperty("pageSize").GetInt32().ShouldBe(200);
    }

    // ---- Tham số sai → 400, không phải 500 (luật T5: khẳng định ĐÚNG con số) ----------------------------------------------

    [Theory]
    [InlineData("subjects?sortBy=bogus")]
    [InlineData("subjects?sortBy=Name")]
    [InlineData("teachers?sortBy=name")] // đúng giá trị mà màn Lớp từng gửi — allowlist của teachers chỉ có fullName
    [InlineData("teachers?sortBy=FullName")]
    [InlineData("teachers?status=bogus")]
    [InlineData("classes?sortBy=fullName")]
    [InlineData("students?sortBy=name")]
    [InlineData("students?status=studying,bogus")]
    [InlineData("enrollments?sortBy=name")]
    [InlineData("receivables?sortBy=name")]
    [InlineData("receivables?status=bogus")]
    [InlineData("receivables/totals?status=bogus")]
    [InlineData("students?page=0")]
    [InlineData("students?pageSize=0")]
    [InlineData("students?pageSize=201")]
    [InlineData("students?page=abc")]
    [InlineData("enrollments?classId=abc")]
    [InlineData("receivables?month=khong-phai-ngay")]
    [InlineData("attendance")] // thiếu classId, sessionDate bắt buộc
    public async Task Get_WithAnInvalidParameter_Is400_ValidationFailed(string path)
    {
        var reply = await W.Api.GetAsync(path);

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, $"GET {path} → {reply.Describe()}");
        reply.ErrorCode.ShouldBe("CORE.VALIDATION.FAILED", reply.Describe());
    }

    [Fact]
    public async Task Get_SearchTextOver200Characters_Is400_MaxLength()
    {
        var reply = await W.Api.GetAsync($"students?searchText={new string('a', 201)}");

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.VALIDATION.FAILED");
        reply.Envelope.GetProperty("error").GetProperty("fieldErrors").GetProperty("SearchText")[0].GetProperty("code").GetString()
            .ShouldBe("CORE.VALIDATION.MAX_LENGTH");
    }

    [Fact]
    public async Task Get_AttendanceSheetForAFutureDate_Is400_NotAnEmptySheet()
    {
        var reply = await W.Api.GetAsync($"attendance?classId={W.ClassMath}&sessionDate={W.Today.AddDays(1):yyyy-MM-dd}");

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, reply.Describe());
        reply.ErrorCode.ShouldBe("CORE.VALIDATION.FAILED");
    }

    // ---- Không tìm thấy → 404 -------------------------------------------------------------------------------------------------

    [Theory]
    [InlineData("subjects")]
    [InlineData("teachers")]
    [InlineData("classes")]
    [InlineData("students")]
    [InlineData("enrollments")]
    [InlineData("receivables")]
    public async Task GetById_OfARecordThatDoesNotExist_Is404(string resource)
    {
        var reply = await W.Api.GetAsync($"{resource}/{Guid.NewGuid()}");

        reply.Status.ShouldBe(HttpStatusCode.NotFound, reply.Describe());
        reply.ErrorCode.ShouldNotBeNullOrWhiteSpace();
    }

    [Theory]
    [InlineData("classes/{0}/fees")]
    [InlineData("receivables/{0}/payments")]
    public async Task GetChildList_OfAParentThatDoesNotExist_Is404_NotAnEmptyList(string template)
    {
        var reply = await W.Api.GetAsync(string.Format(template, Guid.NewGuid()));

        reply.Status.ShouldBe(HttpStatusCode.NotFound, reply.Describe());
    }

    // ---- Tệp xuất -------------------------------------------------------------------------------------------------------------

    public static TheoryData<string, string, string, string, int> ExportCases => new()
    {
        { "students/export", "sortBy=fullName", "Họ tên", "Nguyễn Văn An", 4 },
        { "students/export", "status=studying&sortBy=birthDate&sortDescending=true", "Họ tên", "Trần Thị Bình", 2 },
        { "students/export", "searchText=nguyen", "Trạng thái", "Đang học", 1 },
        { "classes/export", "sortBy=name", "Tên lớp", "Toán 6A", 2 },
        { "classes/export", "searchText=van", "Giáo viên", "Đỗ Thị Hạnh", 1 },
        { "receivables/export", "sortBy=billingMonth&sortDescending=true", "Phải thu", "500000", 7 },
        { "receivables/export", "status=paid", "Còn nợ", "Đã đóng đủ", 1 },
    };

    [Theory]
    [MemberData(nameof(ExportCases))]
    public async Task Export_AsCsv_Is200_WithTheVietnameseHeader_AndOneRowPerListedRecord(string resource, string query, string headerCell, string valueCell, int rows)
    {
        var reply = await W.Api.GetAsync($"{resource}?format=csv&{query}");

        reply.Status.ShouldBe(HttpStatusCode.OK, $"GET {resource} → {reply.Describe()}");
        reply.Response.Content.Headers.ContentType!.MediaType.ShouldBe("text/csv");
        reply.Response.Content.Headers.ContentDisposition!.DispositionType.ShouldBe("attachment");
        var text = reply.Text;
        text.ShouldContain(headerCell);
        text.ShouldContain(valueCell);
        text.Split('\n', StringSplitOptions.RemoveEmptyEntries).Length.ShouldBe(rows + 1, $"một dòng tiêu đề + {rows} dòng dữ liệu; tệp:\n{text}");
    }

    [Theory]
    [InlineData("students/export")]
    [InlineData("classes/export")]
    [InlineData("receivables/export")]
    public async Task Export_AsXlsx_IsA200_ZipPackage_WithTheSpreadsheetContentType(string resource)
    {
        // Đây là định dạng FE thật sự gửi (trung-tam-export.service.ts: format=xlsx).
        var reply = await W.Api.GetAsync($"{resource}?format=xlsx");

        reply.Status.ShouldBe(HttpStatusCode.OK, $"GET {resource} → {reply.Describe()}");
        reply.Response.Content.Headers.ContentType!.MediaType.ShouldBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        reply.Bytes.Take(2).ShouldBe([(byte)'P', (byte)'K'], "tệp .xlsx là gói zip");
    }

    [Theory]
    [InlineData("students/export?format=pdf")]
    [InlineData("classes/export?format=csv&columns=khongCoCot")]
    [InlineData("receivables/export?format=csv&status=bogus")]
    public async Task Export_WithAnInvalidParameter_Is400_NotA500(string path)
    {
        var reply = await W.Api.GetAsync(path);

        reply.Status.ShouldBe(HttpStatusCode.BadRequest, $"GET {path} → {reply.Describe()}");
        reply.ErrorCode.ShouldBe("CORE.VALIDATION.FAILED");
    }
}
