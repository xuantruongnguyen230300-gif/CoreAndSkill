using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Common;

namespace CoreAndSkill.Modules.TrungTam.Domain.Subjects;

// Môn học — bảng trung_tam.subject (spec/trung-tam-day-them/mon-hoc/business-rules.md §5). Danh mục dùng chung của một trung tâm
// (ITenantScoped); xoá mềm qua BaseEntity. Chỉ có tên; tên được trùng (MH-BR-01 đổi 2026-11-21, Q-16).
public sealed class Subject : BaseEntity, ITenantScoped
{
    public Guid TenantId { get; init; }

    public string Name { get; private set; } = string.Empty;

    // Concurrency token — cột hệ thống xmin của PostgreSQL (docs/quy-uoc/be-entity-domain.md §6.2). Chỉ EF ghi.
    public uint Version { get; private set; }

    private Subject()
    {
        // EF Core cần ctor không tham số.
    }

    public static Result<Subject> Create(string name)
    {
        var normalized = TextNormalizer.CollapseWhitespace(name);
        if (normalized.Length == 0)
            return Result.Failure<Subject>(SubjectDomainErrors.NameRequired);

        return Result.Success(new Subject { Name = normalized });
    }

    // Đổi tên là đổi CÙNG MỘT môn ở mọi lớp, giáo viên đang dùng (MH-BR-02) — lớp, giáo viên trỏ bằng id nên không cần làm gì thêm.
    public Result Rename(string name)
    {
        var normalized = TextNormalizer.CollapseWhitespace(name);
        if (normalized.Length == 0)
            return Result.Failure(SubjectDomainErrors.NameRequired);

        Name = normalized;
        return Result.Success();
    }

    // Xoá mềm — việc chặn "đang được dùng" (MH-BR-03) là của handler, vì cần đọc bảng khác.
    public void Remove() => IsDeleted = true;
}
