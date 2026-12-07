using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Application.Common.Cqrs;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

// POST /api/v1/trung-tam/students. Không có Status: học sinh mới luôn Đang học (HS-BR-01).
public sealed record CreateStudentCommand(
    string FullName,
    DateOnly? BirthDate,
    string? SchoolClass,
    string? ParentName,
    string? ParentPhone,
    string? Note) : ICommand<CreatedIdDto>;
