using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

// POST /api/v1/trung-tam/teachers. Không có Status: giáo viên mới luôn Đang dạy (GV-BR-02). SubjectIds: tập môn dạy (rỗng hợp lệ).
public sealed record CreateTeacherCommand(
    string FullName,
    string? Phone,
    string? Note,
    IReadOnlyList<Guid> SubjectIds) : ICommand<CreatedIdDto>;
