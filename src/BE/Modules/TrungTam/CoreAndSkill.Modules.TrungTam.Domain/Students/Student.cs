using CoreAndSkill.Core.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Students;

// Học sinh — bảng trung_tam.student (spec/trung-tam-day-them/hoc-sinh/business-rules.md §5). Dữ liệu của một trung tâm
// (ITenantScoped); xoá mềm qua BaseEntity. Chỉ Họ tên bắt buộc (HS-BR-02); trùng họ tên hợp lệ nên không có unique.
public sealed class Student : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public string FullName { get; private set; } = string.Empty;
    public DateOnly? BirthDate { get; private set; }
    public string? SchoolClass { get; private set; }
    public string? ParentName { get; private set; }
    public string? ParentPhone { get; private set; }
    public string? Note { get; private set; }
    public StudentStatus Status { get; private set; } = StudentStatus.Studying;

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private Student()
    {
        // EF Core cần ctor không tham số.
    }

    // Học sinh mới luôn `Đang học` (HS-BR-01). Ngày sinh không ở tương lai do validator kiểm (cần đồng hồ).
    public static Result<Student> Create(
        string fullName,
        DateOnly? birthDate,
        string? schoolClass,
        string? parentName,
        string? parentPhone,
        string? note)
    {
        var name = fullName?.Trim();
        if (string.IsNullOrEmpty(name))
            return Result.Failure<Student>(StudentDomainErrors.FullNameRequired);

        return Result.Success(new Student
        {
            FullName = name,
            BirthDate = birthDate,
            SchoolClass = Normalize(schoolClass),
            ParentName = Normalize(parentName),
            ParentPhone = Normalize(parentPhone),
            Note = Normalize(note),
            Status = StudentStatus.Studying,
        });
    }

    // Sửa hồ sơ, kể cả đổi trạng thái (HS-US-01). Việc đóng ghi danh mở khi sang Bảo lưu/Nghỉ (HS-BR-04) là của handler (cần đọc, ghi bảng ghi danh).
    public Result Update(
        string fullName,
        DateOnly? birthDate,
        string? schoolClass,
        string? parentName,
        string? parentPhone,
        string? note,
        StudentStatus status)
    {
        var name = fullName?.Trim();
        if (string.IsNullOrEmpty(name))
            return Result.Failure(StudentDomainErrors.FullNameRequired);

        FullName = name;
        BirthDate = birthDate;
        SchoolClass = Normalize(schoolClass);
        ParentName = Normalize(parentName);
        ParentPhone = Normalize(parentPhone);
        Note = Normalize(note);
        Status = status;
        return Result.Success();
    }

    // Xoá mềm — việc chặn "đã có ghi danh" (HS-BR-03) là của handler, vì cần đọc bảng khác.
    public void Remove() => IsDeleted = true;

    private static string? Normalize(string? value)
    {
        var trimmed = value?.Trim();
        return string.IsNullOrEmpty(trimmed) ? null : trimmed;
    }
}
