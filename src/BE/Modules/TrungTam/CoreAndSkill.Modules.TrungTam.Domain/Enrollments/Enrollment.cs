using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Enrollments;

// Ghi danh — bảng trung_tam.enrollment (spec/trung-tam-day-them/ghi-danh/business-rules.md §5): xếp một học sinh vào một lớp, có ngày vào
// và ngày ra (trống = đang học). Dữ liệu của một trung tâm (ITenantScoped); xoá mềm qua BaseEntity.
//
// Entity chỉ giữ bất biến của CHÍNH nó (ngày ra không trước ngày vào — GD-BR-01). Mọi luật cần đọc bảng khác là của handler: học sinh,
// lớp có tồn tại, học sinh Đang học (GD-BR-03), ghi danh mở trùng hay chồng khoảng ngày (GD-BR-02), chặn xoá (GD-BR-06). Không có luật
// sĩ số (GD-BR-04). Đổi lớp không phải thao tác của entity: đóng ghi danh cũ (Update/Close) rồi mở ghi danh mới (Create) — GD-BR-05.
public sealed class Enrollment : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public Guid StudentId { get; private set; }
    public Guid ClassId { get; private set; }

    // Ngày vào (bắt buộc) và ngày ra (trống = ghi danh mở).
    public DateOnly StartDate { get; private set; }
    public DateOnly? EndDate { get; private set; }

    public string? Note { get; private set; }

    // Ghi danh mở = chưa có ngày ra.
    public bool IsOpen => EndDate is null;

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private Enrollment()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Enrollment> Create(Guid studentId, Guid classId, DateOnly startDate, DateOnly? endDate, string? note)
    {
        if (endDate is not null && endDate.Value < startDate)
            return Result.Failure<Enrollment>(EnrollmentDomainErrors.EndDateBeforeStart);

        return Result.Success(new Enrollment
        {
            StudentId = studentId,
            ClassId = classId,
            StartDate = startDate,
            EndDate = endDate,
            Note = TextNormalizer.NormalizeOptional(note),
        });
    }

    // Ghi ngày ra / sửa (GD-US-01). Học sinh và lớp KHÔNG đổi được — đổi lớp là đóng ghi danh này và mở ghi danh mới (GD-BR-05).
    public Result Update(DateOnly startDate, DateOnly? endDate, string? note)
    {
        if (endDate is not null && endDate.Value < startDate)
            return Result.Failure(EnrollmentDomainErrors.EndDateBeforeStart);

        StartDate = startDate;
        EndDate = endDate;
        Note = TextNormalizer.NormalizeOptional(note);
        return Result.Success();
    }

    // Đóng ghi danh mở bằng một ngày ra (HS-BR-04: đổi trạng thái học sinh sang Bảo lưu/Nghỉ). Không đụng ngày vào, ghi chú.
    public Result Close(DateOnly endDate)
    {
        if (endDate < StartDate)
            return Result.Failure(EnrollmentDomainErrors.EndDateBeforeStart);

        EndDate = endDate;
        return Result.Success();
    }

    // Xoá mềm (huỷ ghi danh nhầm) — việc chặn "đã có điểm danh hoặc khoản phải thu" (GD-BR-06) là của handler, vì cần đọc bảng khác.
    public void Remove() => IsDeleted = true;
}
