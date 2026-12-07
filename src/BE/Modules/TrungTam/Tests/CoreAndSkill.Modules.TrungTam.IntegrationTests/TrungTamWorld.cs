using CoreAndSkill.Core.Application.Roles;
using CoreAndSkill.Core.Application.Users;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Tests.Shared;
using CoreAndSkill.Modules.TrungTam.Application.Attendances;
using CoreAndSkill.Modules.TrungTam.Application.Classes;
using CoreAndSkill.Modules.TrungTam.Application.Enrollments;
using CoreAndSkill.Modules.TrungTam.Application.Receivables;
using CoreAndSkill.Modules.TrungTam.Application.Students;
using CoreAndSkill.Modules.TrungTam.Application.Subjects;
using CoreAndSkill.Modules.TrungTam.Application.Teachers;
using MediatR;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Shouldly;
using Xunit;

namespace CoreAndSkill.Modules.TrungTam.IntegrationTests;

// Một trung tâm có DỮ LIỆU CÓ QUAN HỆ THẬT — môn, giáo viên có môn dạy, lớp có giáo viên + môn + học phí + lịch, học sinh đủ ba trạng thái, ghi danh
// (mở và đã đóng), buổi điểm danh, khoản phải thu hai tháng, giao dịch thu (một chưa huỷ, một đã huỷ). Mọi danh sách, tổng, báo cáo, tệp xuất của module
// đều có dòng; câu LINQ nạp quan hệ (giáo viên ↔ môn, lớp ↔ lịch, ghi danh ↔ học sinh, lớp) chạy trên dòng thật, không trên danh sách rỗng.
//
// Gieo bằng ISender (không qua HTTP) để việc gieo không phụ thuộc controller đang test; chỉ ĐỌC/GHI sau đó mới đi HTTP.
internal sealed class TrungTamWorld
{
    public const decimal MathFee = 500_000m;
    public const decimal LiteratureFee = 400_000m;
    public const decimal AnMathPartialPaid = 200_000m;

    public required TestTenant Tenant { get; init; }

    public required string TenantCode { get; init; }

    public required TrungTamApi Api { get; init; }

    // Ngày theo giờ trung tâm (+07:00) — cùng cách validator của module tính "hôm nay".
    public required DateOnly Today { get; init; }

    public DateOnly MonthStart => new(Today.Year, Today.Month, 1);

    public DateOnly PreviousMonthStart => MonthStart.AddMonths(-1);

    public DateOnly NextMonthStart => MonthStart.AddMonths(1);

    public Guid SubjectMath { get; set; }
    public Guid SubjectLiterature { get; set; }
    public Guid SubjectEnglish { get; set; }
    public Guid SubjectUnused { get; set; }

    public Guid TeacherMathEnglish { get; set; }
    public Guid TeacherLiterature { get; set; }
    public Guid TeacherInactive { get; set; }

    public Guid ClassMath { get; set; }
    public Guid ClassLiterature { get; set; }

    public Guid StudentAn { get; set; }
    public Guid StudentBinh { get; set; }
    public Guid StudentOnHold { get; set; }
    public Guid StudentLeft { get; set; }

    public Guid EnrollmentAnMath { get; set; }
    public Guid EnrollmentBinhMath { get; set; }
    public Guid EnrollmentAnLiterature { get; set; }
    public Guid EnrollmentBinhLiteratureClosed { get; set; }

    public Guid SessionMathToday { get; set; }
    public Guid SessionMathYesterday { get; set; }

    // Khoản phải thu: tháng này — An/Toán thu một phần, Bình/Toán đã đóng đủ, An/Văn chưa đóng; tháng trước — Bình/Văn chưa đóng,
    // An/Toán chưa đóng (mang một giao dịch thu ĐÃ HUỶ).
    public Guid ReceivableAnMathCurrent { get; set; }
    public Guid ReceivableBinhMathCurrent { get; set; }
    public Guid ReceivableAnLiteratureCurrent { get; set; }
    public Guid ReceivableBinhLiteraturePrevious { get; set; }
    public Guid ReceivableAnMathPrevious { get; set; }

    public Guid PaymentAnMathCurrent { get; set; }
    public Guid PaymentCancelled { get; set; }
}

// Host + PostgreSQL thật; mỗi lần CreateWorldAsync dựng LẠI dữ liệu (xoá sạch rồi gieo) và đăng nhập thật bằng tài khoản quản trị đơn vị.
[Trait("Category", "RequiresDocker")]
internal sealed class TrungTamTestHost(PostgresFixture db) : IAsyncDisposable
{
    private static int _tenantSequence;

    private readonly B4DockerHost _host = new(
        db.ConnectionString,
        // Hạn mức đăng nhập theo IP (5/phút) nâng lên: mỗi test đăng nhập một lần, và thứ cần kiểm không phải 429.
        extraConfig: new Dictionary<string, string?>
        {
            ["Core:RateLimit:LoginPermitLimit"] = "100",
            ["Core:RateLimit:GlobalPermitLimit"] = "100000",
        });

    public PostgresFixture Db => db;

    public IServiceProvider Services => _host.Services;

    public Task<T> InScopeAsync<T>(TrungTamWorld world, Func<IServiceProvider, Task<T>> action) => _host.AsAsync(world.Tenant, action);

    // Thư mục kho tệp của host — để kiểm không còn tệp tạm sau việc nhập.
    public string FileRootPath => _host.Factory.FileRootPath;

    // Bảng DỮ LIỆU của module (ngoài schema core có cột tenant_id) — cùng cách PostgresFixture dò.
    private const string ModuleTablesSql = """
        SELECT format('%I.%I', c.table_schema, c.table_name)
        FROM information_schema.columns c
        JOIN information_schema.tables t
          ON t.table_schema = c.table_schema AND t.table_name = c.table_name AND t.table_type = 'BASE TABLE'
        WHERE c.column_name = 'tenant_id'
          AND c.table_schema NOT IN ('core', 'public', 'information_schema', 'pg_catalog')
        ORDER BY 1
        """;

    private TrungTamWorld? _base;
    private static int _userSequence;

    // Lần đầu: xoá sạch, tạo đơn vị, đăng nhập THẬT. Các lần sau (cùng host): giữ đơn vị, quản trị và phiên đăng nhập, chỉ xoá DỮ LIỆU của module cùng việc,
    // tệp, outbox, nhật ký rồi gieo lại — để một lớp 70 test không đăng nhập 70 lần (hạn mức đăng nhập theo IP tối đa 100/phút) và không băm mật khẩu 70 lần.
    public async Task<TrungTamWorld> CreateWorldAsync()
    {
        TrungTamWorld world;
        if (_base is null)
        {
            await db.ResetAsync();

            var code = $"DV-TT{Interlocked.Increment(ref _tenantSequence)}";
            var tenant = await _host.CreateTenantAsync(code);

            // Quản trị đơn vị mới tạo còn cờ buộc đổi mật khẩu — chặn mọi endpoint ngoài bốn đường (docs/contracts/auth.md §1.2).
            (await db.QueryAsync(
                "UPDATE core.app_user SET must_change_password = false WHERE id = @id RETURNING 1",
                r => r.GetInt32(0), new NpgsqlParameter("id", tenant.AdminUserId))).ShouldHaveSingleItem();

            var browser = new CookieBrowser(_host.Factory.CreateHttpsClient(
                new WebApplicationFactoryClientOptions { AllowAutoRedirect = false, HandleCookies = false }));
            var csrf = await browser.LoginAsync(code, tenant.AdminUserName, B4DockerHost.Password);
            browser.Holds(CookieBrowser.SessionCookie).ShouldBeTrue("chống test rỗng: đăng nhập phải phát cookie phiên");

            _base = new TrungTamWorld { Tenant = tenant, TenantCode = code, Api = new TrungTamApi(browser, csrf), Today = default };
        }
        else
        {
            await ResetDataKeepingTenantAsync();
        }

        world = new TrungTamWorld
        {
            Tenant = _base.Tenant,
            TenantCode = _base.TenantCode,
            Api = _base.Api,
            Today = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(7)),
        };

        await SeedAsync(world);
        return world;
    }

    private async Task ResetDataKeepingTenantAsync()
    {
        var moduleTables = await db.QueryAsync(ModuleTablesSql, r => r.GetString(0));
        moduleTables.ShouldNotBeEmpty("script của module phải đã tạo bảng — nếu không, phép xoá rỗng và dữ liệu cũ nằm lại");

        var tables = string.Join(", ", [.. moduleTables, "core.audit_log", "core.job", "core.outbox_message", "core.file", "core.notification_recipient", "core.notification"]);
        await using var connection = new NpgsqlConnection(db.ConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand($"TRUNCATE TABLE {tables}", connection);
        await command.ExecuteNonQueryAsync();

        (await db.CountAsync("SELECT count(*) FROM core.app_user WHERE id = @id", new NpgsqlParameter("id", _base!.Tenant.AdminUserId)))
            .ShouldBe(1, "chống xoá nhầm quản trị đơn vị");
    }

    // Client KHÔNG đăng nhập — cho ca 401.
    public TrungTamApi Anonymous()
        => new(new CookieBrowser(_host.Factory.CreateHttpsClient(
            new WebApplicationFactoryClientOptions { AllowAutoRedirect = false, HandleCookies = false })), "khong-dang-nhap");

    // Người dùng THẬT của đơn vị, đăng nhập thật, nhưng vai trò chỉ có quyền của FakeTenantSeedSource (core.user.read) — KHÔNG có khoá quyền nào của module.
    public async Task<TrungTamApi> LoginWithoutModulePermissionsAsync(TrungTamWorld world)
    {
        const string userName = "khong.quyen";
        var seedRole = await _host.SeedRoleIdAsync(world.Tenant);
        var created = await SendAsync(world, new CreateUserCommand(userName, "khong.quyen@vd.vn", "Người không quyền", B4DockerHost.Password, [seedRole]), "người dùng không quyền");

        (await db.QueryAsync(
            "UPDATE core.app_user SET must_change_password = false WHERE id = @id RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("id", created.Id))).ShouldHaveSingleItem();

        var browser = new CookieBrowser(_host.Factory.CreateHttpsClient(
            new WebApplicationFactoryClientOptions { AllowAutoRedirect = false, HandleCookies = false }));
        var csrf = await browser.LoginAsync(world.TenantCode, userName, B4DockerHost.Password);
        return new TrungTamApi(browser, csrf);
    }

    // Người dùng THẬT với một vai trò mới mang ĐÚNG các khoá quyền cho trước (và không gì khác), đăng nhập thật. Khoá ghi thẳng vào core.role_permission —
    // cùng bảng mà bộ kiểm quyền đọc; không đi vòng qua bypass của quản trị đơn vị.
    public async Task<TrungTamApi> LoginWithPermissionsAsync(TrungTamWorld world, string namePrefix, params string[] permissionCodes)
    {
        // Đơn vị và tài khoản sống qua nhiều test của lớp — tên không trùng giữa các test.
        var userName = $"{namePrefix}.{Interlocked.Increment(ref _userSequence)}";
        var role = await SendAsync(world, new CreateRoleCommand($"vai-tro-{userName}"), $"vai trò của {userName}");

        var granted = await db.QueryAsync(
            "INSERT INTO core.role_permission (id, tenant_id, role_id, permission_id, is_deleted) "
            + "SELECT gen_random_uuid(), @t, @r, p.id, false FROM core.permission p WHERE p.code = ANY(@codes) RETURNING 1",
            r => r.GetInt32(0),
            new NpgsqlParameter("t", world.Tenant.Id),
            new NpgsqlParameter("r", role.Id),
            new NpgsqlParameter("codes", permissionCodes));
        granted.Count.ShouldBe(permissionCodes.Length, "mọi khoá quyền phải có trong core.permission (seed bằng script của module)");

        var created = await SendAsync(
            world, new CreateUserCommand(userName, $"{userName}@vd.vn", $"Người dùng {userName}", B4DockerHost.Password, [role.Id]), $"người dùng {userName}");
        (await db.QueryAsync(
            "UPDATE core.app_user SET must_change_password = false WHERE id = @id RETURNING 1",
            r => r.GetInt32(0), new NpgsqlParameter("id", created.Id))).ShouldHaveSingleItem();

        var browser = new CookieBrowser(_host.Factory.CreateHttpsClient(
            new WebApplicationFactoryClientOptions { AllowAutoRedirect = false, HandleCookies = false }));
        var csrf = await browser.LoginAsync(world.TenantCode, userName, B4DockerHost.Password);
        return new TrungTamApi(browser, csrf);
    }

    // Một học sinh của đơn vị KHÁC (đơn vị thứ hai trong cùng database) — để kiểm bản ghi của đơn vị khác không lọt, và ra 404 chứ không 403 (luật M7).
    public async Task<Guid> CreateStudentInAnotherTenantAsync()
    {
        var foreign = await _host.CreateTenantAsync($"DV-TTK{Interlocked.Increment(ref _tenantSequence)}");
        var created = await _host.AsAsync(foreign, sp => sp.GetRequiredService<ISender>().Send(
            new CreateStudentCommand("Học sinh đơn vị khác", null, null, null, null, null)));
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);
        return created.Value.Id;
    }

    // Một môn của đơn vị KHÁC — để kiểm danh sách môn của tổng quan không lẫn đơn vị khác.
    public async Task<Guid> CreateSubjectInAnotherTenantAsync(string name)
    {
        var foreign = await _host.CreateTenantAsync($"DV-TTK{Interlocked.Increment(ref _tenantSequence)}");
        var created = await _host.AsAsync(foreign, sp => sp.GetRequiredService<ISender>().Send(new CreateSubjectCommand(name)));
        created.IsSuccess.ShouldBeTrue(created.Error?.Code);
        return created.Value.Id;
    }

    // ---- Gieo ----------------------------------------------------------------------------------------

    private async Task<T> SendAsync<T>(TrungTamWorld world, IRequest<Result<T>> request, string what)
    {
        var result = await _host.AsAsync(world.Tenant, sp => sp.GetRequiredService<ISender>().Send(request));
        result.IsSuccess.ShouldBeTrue($"gieo '{what}' hỏng: {result.Error?.Code} {string.Join(';', result.Error?.FieldErrors.Keys ?? [])}");
        return result.Value;
    }

    private async Task SendAsync(TrungTamWorld world, IRequest<Result> request, string what)
    {
        var result = await _host.AsAsync(world.Tenant, sp => sp.GetRequiredService<ISender>().Send(request));
        result.IsSuccess.ShouldBeTrue($"gieo '{what}' hỏng: {result.Error?.Code} {string.Join(';', result.Error?.FieldErrors.Keys ?? [])}");
    }

    private async Task SeedAsync(TrungTamWorld w)
    {
        // Môn
        w.SubjectMath = (await SendAsync(w, new CreateSubjectCommand("Toán"), "môn Toán")).Id;
        w.SubjectLiterature = (await SendAsync(w, new CreateSubjectCommand("Ngữ văn"), "môn Ngữ văn")).Id;
        w.SubjectEnglish = (await SendAsync(w, new CreateSubjectCommand("Tiếng Anh"), "môn Tiếng Anh")).Id;
        w.SubjectUnused = (await SendAsync(w, new CreateSubjectCommand("Môn chưa ai dùng"), "môn chưa dùng")).Id;

        // Giáo viên có môn dạy (quan hệ nhiều-nhiều — đúng chỗ câu LINQ nạp môn dạy từng nổ ở DB thật)
        w.TeacherMathEnglish = (await SendAsync(
            w, new CreateTeacherCommand("Phạm Minh Đức", "0901234567", "Dạy Toán và Anh", [w.SubjectMath, w.SubjectEnglish]), "giáo viên Toán+Anh")).Id;
        w.TeacherLiterature = (await SendAsync(
            w, new CreateTeacherCommand("Đỗ Thị Hạnh", null, null, [w.SubjectLiterature]), "giáo viên Văn")).Id;
        w.TeacherInactive = (await SendAsync(
            w, new CreateTeacherCommand("Âu Dương Nghỉ", "0987654321", "Đã nghỉ", [w.SubjectMath]), "giáo viên sẽ nghỉ")).Id;
        // Token đồng thời của giáo viên lấy THẲNG từ cột hệ thống xmin (đúng thứ EfTeacherRepository dùng làm Version) — không qua truy vấn
        // chi tiết của module, để việc gieo không hỏng theo lỗi của chính endpoint đọc giáo viên mà test này đang canh.
        var inactiveVersion = (await db.QueryAsync(
            "SELECT xmin::text FROM trung_tam.teacher WHERE id = @id", r => r.GetString(0), new NpgsqlParameter("id", w.TeacherInactive))).Single();
        await SendAsync(
            w, new UpdateTeacherCommand(w.TeacherInactive, "Âu Dương Nghỉ", "0987654321", "inactive", "Đã nghỉ", [w.SubjectMath], inactiveVersion),
            "cho giáo viên nghỉ");

        // Lớp: giáo viên + môn + lịch + học phí ban đầu. Bắt đầu từ đầu THÁNG TRƯỚC nên chạy ở cả hai tháng.
        w.ClassMath = (await SendAsync(
            w,
            new CreateClassCommand(
                "Toán 6A", w.SubjectMath, w.TeacherMathEnglish, w.PreviousMonthStart, null, "Lớp buổi tối",
                [new ClassScheduleRow(2, "18:00", "19:30"), new ClassScheduleRow(4, "18:00", "19:30")],
                TrungTamWorld.MathFee),
            "lớp Toán")).Id;
        w.ClassLiterature = (await SendAsync(
            w,
            new CreateClassCommand(
                "Ngữ văn 7B", w.SubjectLiterature, w.TeacherLiterature, w.PreviousMonthStart, null, null, [], TrungTamWorld.LiteratureFee),
            "lớp Văn")).Id;

        // Học sinh đủ ba trạng thái
        w.StudentAn = (await SendAsync(
            w, new CreateStudentCommand("Nguyễn Văn An", new DateOnly(2012, 5, 10), "6A", "Nguyễn Văn Bố", "0912345678", "Học sinh khá"), "học sinh An")).Id;
        w.StudentBinh = (await SendAsync(
            w, new CreateStudentCommand("Trần Thị Bình", new DateOnly(2011, 9, 1), null, null, null, null), "học sinh Bình")).Id;
        w.StudentOnHold = (await SendAsync(
            w, new CreateStudentCommand("Lê Hoàng Cường", null, "7B", null, null, null), "học sinh bảo lưu")).Id;
        w.StudentLeft = (await SendAsync(
            w, new CreateStudentCommand("Đặng Thị Dung", new DateOnly(2010, 1, 15), null, "Đặng Văn E", "0933333333", null), "học sinh nghỉ")).Id;
        await ChangeStudentStatusAsync(w, w.StudentOnHold, "on_hold");
        await ChangeStudentStatusAsync(w, w.StudentLeft, "left");

        // Ghi danh: ba mở, một đã đóng (ngày ra = 10 ngày sau ngày vào)
        var classStart = w.PreviousMonthStart;
        w.EnrollmentAnMath = (await SendAsync(w, new CreateEnrollmentCommand(w.StudentAn, w.ClassMath, classStart, null, null), "ghi danh An-Toán")).Id;
        w.EnrollmentBinhMath = (await SendAsync(w, new CreateEnrollmentCommand(w.StudentBinh, w.ClassMath, classStart, null, "Ghi danh mẫu"), "ghi danh Bình-Toán")).Id;
        w.EnrollmentAnLiterature = (await SendAsync(w, new CreateEnrollmentCommand(w.StudentAn, w.ClassLiterature, classStart, null, null), "ghi danh An-Văn")).Id;
        w.EnrollmentBinhLiteratureClosed = (await SendAsync(
            w, new CreateEnrollmentCommand(w.StudentBinh, w.ClassLiterature, classStart, classStart.AddDays(10), null), "ghi danh Bình-Văn đã đóng")).Id;

        // Điểm danh hai buổi của lớp Toán (hôm nay và hôm qua — không ở tương lai, cùng nằm trong khoảng ghi danh)
        w.SessionMathToday = (await SendAsync(
            w,
            new CreateAttendanceCommand(
                w.ClassMath, w.Today, "Buổi hôm nay",
                [new AttendanceRowInput(w.EnrollmentAnMath, "present", null), new AttendanceRowInput(w.EnrollmentBinhMath, "excused", "Ốm")]),
            "điểm danh hôm nay")).Id;
        w.SessionMathYesterday = (await SendAsync(
            w,
            new CreateAttendanceCommand(
                w.ClassMath, w.Today.AddDays(-1), null,
                [new AttendanceRowInput(w.EnrollmentAnMath, "present", null), new AttendanceRowInput(w.EnrollmentBinhMath, "unexcused", null)]),
            "điểm danh hôm qua")).Id;

        // Khoản phải thu hai tháng
        await SendAsync(w, new CreateMonthlyReceivablesCommand(w.PreviousMonthStart, null), "phiếu thu tháng trước");
        await SendAsync(w, new CreateMonthlyReceivablesCommand(w.MonthStart, null), "phiếu thu tháng này");

        var receivables = (await SendAsync(w, new GetReceivablesListQuery(1, 200), "đọc khoản phải thu")).Items;

        Guid IdOf(Guid student, Guid classId, DateOnly month)
            => receivables.Single(r => r.StudentId == student && r.ClassId == classId && r.BillingMonth == month).Id;

        w.ReceivableAnMathCurrent = IdOf(w.StudentAn, w.ClassMath, w.MonthStart);
        w.ReceivableBinhMathCurrent = IdOf(w.StudentBinh, w.ClassMath, w.MonthStart);
        w.ReceivableAnLiteratureCurrent = IdOf(w.StudentAn, w.ClassLiterature, w.MonthStart);
        w.ReceivableBinhLiteraturePrevious = IdOf(w.StudentBinh, w.ClassLiterature, w.PreviousMonthStart);
        w.ReceivableAnMathPrevious = IdOf(w.StudentAn, w.ClassMath, w.PreviousMonthStart);

        // Giao dịch thu: một phần (chưa huỷ), đánh dấu đã thanh toán, và một giao dịch bị huỷ
        w.PaymentAnMathCurrent = (await SendAsync(
            w, new RecordPaymentCommand(w.ReceivableAnMathCurrent, TrungTamWorld.AnMathPartialPaid, w.Today, "cash", "Đóng đợt 1"), "thu một phần")).PaymentId;
        await SendAsync(w, new MarkReceivablePaidCommand(w.ReceivableBinhMathCurrent, "Miễn giảm"), "đánh dấu đã đóng");
        w.PaymentCancelled = (await SendAsync(
            w, new RecordPaymentCommand(w.ReceivableAnMathPrevious, 100_000m, w.Today, "bank_transfer", "Nhập nhầm"), "thu sẽ huỷ")).PaymentId;
        await SendAsync(w, new CancelPaymentCommand(w.ReceivableAnMathPrevious, w.PaymentCancelled, "Nhập nhầm"), "huỷ giao dịch");
    }

    private async Task ChangeStudentStatusAsync(TrungTamWorld w, Guid id, string status)
    {
        var s = await SendAsync(w, new GetStudentByIdQuery(id), "đọc học sinh");
        await SendAsync(
            w,
            new UpdateStudentCommand(id, s.FullName, s.BirthDate, s.SchoolClass, s.ParentName, s.ParentPhone, s.Note, status, s.Version),
            $"đặt trạng thái {status}");
    }

    public async ValueTask DisposeAsync() => await _host.DisposeAsync();
}
