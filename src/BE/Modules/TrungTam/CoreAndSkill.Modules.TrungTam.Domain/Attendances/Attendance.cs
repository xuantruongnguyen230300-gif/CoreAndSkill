using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Attendances;

// Một dòng điểm danh — bảng trung_tam.attendance (DD §5): trạng thái của MỘT ghi danh ở MỘT buổi. Thuộc aggregate ClassSession: chỉ
// ClassSession tạo và sửa nó. Không bao giờ xoá — sửa trạng thái thay vì xoá (DD §4); cặp (buổi, ghi danh) là duy nhất.
public sealed class Attendance : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid SessionId { get; private set; }
    public Guid EnrollmentId { get; private set; }
    public AttendanceStatus Status { get; private set; }
    public string? Note { get; private set; }

    private Attendance()
    {
        // EF Core cần ctor không tham số.
    }

    internal static Attendance Create(Guid sessionId, AttendanceInput input)
        => new()
        {
            SessionId = sessionId,
            EnrollmentId = input.EnrollmentId,
            Status = input.Status,
            Note = TextNormalizer.NormalizeOptional(input.Note),
        };

    internal void Set(AttendanceInput input)
    {
        Status = input.Status;
        Note = TextNormalizer.NormalizeOptional(input.Note);
    }
}

// Một dòng điểm danh do người dùng gửi — đầu vào của ClassSession.Create / Update.
public sealed record AttendanceInput(Guid EnrollmentId, AttendanceStatus Status, string? Note);
