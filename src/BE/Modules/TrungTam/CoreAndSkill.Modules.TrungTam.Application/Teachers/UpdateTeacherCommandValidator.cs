using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

internal sealed class UpdateTeacherCommandValidator : AbstractValidator<UpdateTeacherCommand>
{
    public UpdateTeacherCommandValidator()
    {
        RuleFor(x => x.FullName).FullNameRules();
        RuleFor(x => x.Phone).OptionalText(TeacherRules.PhoneMaxLength);
        RuleFor(x => x.Note).OptionalText(TeacherRules.NoteMaxLength);
        RuleFor(x => x.SubjectIds).SubjectIdsRules();

        // Trống hay chỉ khoảng trắng ⇒ REQUIRED; có chữ mà không thuộc hai mã ⇒ FORMAT. Hai rule loại trừ nhau (cùng dùng IsNullOrWhiteSpace) để một lỗi chỉ ra một mã.
        RuleFor(x => x.Status).NotEmpty().WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.Status)
            .Must(status => TeacherStatusCodes.TryParse(status, out _))
            .WithErrorCode(CommonErrors.Format.Code)
            .When(x => !string.IsNullOrWhiteSpace(x.Status));

        // KHÔNG validate Version ở đây, có chủ đích — luật 3 của 06-concurrency-control.md §6.3: thiếu thì 409, không phải 400.
    }
}
