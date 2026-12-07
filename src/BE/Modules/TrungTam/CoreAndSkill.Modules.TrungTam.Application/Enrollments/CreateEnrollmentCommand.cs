using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Enrollments;

// POST /api/v1/trung-tam/enrollments — xếp học sinh vào lớp (GD-US-01). Id, ngày vào nullable để thiếu trường ra REQUIRED thay vì 400
// đọc thân. EndDate trống = đang học.
public sealed record CreateEnrollmentCommand(
    Guid? StudentId,
    Guid? ClassId,
    DateOnly? StartDate,
    DateOnly? EndDate,
    string? Note) : ICommand<CreatedIdDto>;
