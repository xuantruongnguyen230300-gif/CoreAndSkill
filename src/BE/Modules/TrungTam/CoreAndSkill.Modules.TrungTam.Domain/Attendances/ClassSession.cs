using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Attendances;

// Buổi học — bảng trung_tam.class_session kèm trung_tam.attendance (spec/trung-tam-day-them/diem-danh/business-rules.md §5): một lần lớp
// học diễn ra vào một ngày, đơn vị để điểm danh. Dữ liệu của một trung tâm (ITenantScoped); buổi không xoá (DD §4) nên không có Remove.
//
// Entity chỉ giữ bất biến của CHÍNH nó (mỗi ghi danh tối đa một dòng điểm danh — DD-BR-02). Mọi luật cần đọc bảng khác hay đồng hồ là
// của handler: lớp có tồn tại, ngày không ở tương lai (DD-BR-03), tập học sinh khớp danh sách ghi danh hiệu lực ngày buổi (DD-BR-02),
// mỗi lớp tối đa một buổi mỗi ngày (unique ux_class_session_tenant_class_date_active). Lớp và ngày KHÔNG đổi sau khi tạo.
public sealed class ClassSession : BaseEntity, ITenantScoped
{
    private readonly List<Attendance> _attendances = [];

    public Guid TenantId { get; init; }

    public Guid ClassId { get; private set; }
    public DateOnly SessionDate { get; private set; }
    public string? Note { get; private set; }

    // Các dòng điểm danh đã lưu — chỉ dòng chưa xoá mềm (query filter lúc nạp).
    public IReadOnlyCollection<Attendance> Attendances => _attendances;

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private ClassSession()
    {
        // EF Core cần ctor không tham số.
    }

    // Buổi mới kèm điểm danh của từng học sinh.
    public static Result<ClassSession> Create(
        Guid classId, DateOnly sessionDate, string? note, IReadOnlyCollection<AttendanceInput> rows)
    {
        var error = CheckRows(rows);
        if (error is not null)
            return Result.Failure<ClassSession>(error);

        var created = new ClassSession
        {
            ClassId = classId,
            SessionDate = sessionDate,
            Note = TextNormalizer.NormalizeOptional(note),
        };
        foreach (var row in rows)
            created._attendances.Add(Attendance.Create(created.Id, row));

        return Result.Success(created);
    }

    // Sửa buổi đã lưu (DD-AC-01.2, DD-AC-01.4): ghi ghi chú và trạng thái từng dòng. Dòng đã có thì cập nhật; ghi danh chưa có dòng
    // (ghi danh thêm sau khi buổi được lưu) thì thêm dòng mới. Dòng của ghi danh KHÔNG có trong `rows` giữ nguyên — không xoá dòng nào.
    public Result Update(string? note, IReadOnlyCollection<AttendanceInput> rows)
    {
        var error = CheckRows(rows);
        if (error is not null)
            return Result.Failure(error);

        Note = TextNormalizer.NormalizeOptional(note);

        var existing = _attendances.Where(a => !a.IsDeleted).ToDictionary(a => a.EnrollmentId);
        foreach (var row in rows)
        {
            if (existing.TryGetValue(row.EnrollmentId, out var current))
                current.Set(row);
            else
                _attendances.Add(Attendance.Create(Id, row));
        }

        return Result.Success();
    }

    private static Error? CheckRows(IReadOnlyCollection<AttendanceInput> rows)
    {
        var seen = new HashSet<Guid>();
        return rows.All(row => seen.Add(row.EnrollmentId)) ? null : AttendanceDomainErrors.RowDuplicate;
    }
}
