using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Students;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Students;

internal sealed class UpdateStudentCommandValidator : AbstractValidator<UpdateStudentCommand>
{
    public UpdateStudentCommandValidator(TimeProvider timeProvider)
    {
        RuleFor(x => x.FullName).FullNameRules();
        RuleFor(x => x.BirthDate).BirthDateNotInFuture(timeProvider);
        RuleFor(x => x.SchoolClass).OptionalText(StudentRules.SchoolClassMaxLength);
        RuleFor(x => x.ParentName).OptionalText(StudentRules.ParentNameMaxLength);
        RuleFor(x => x.ParentPhone).OptionalText(StudentRules.ParentPhoneMaxLength);
        RuleFor(x => x.Note).OptionalText(StudentRules.NoteMaxLength);

        // Trống hay chỉ khoảng trắng ⇒ REQUIRED; có chữ mà không thuộc ba mã ⇒ FORMAT. Hai rule loại trừ nhau (cùng dùng IsNullOrWhiteSpace) để một lỗi chỉ ra một mã.
        RuleFor(x => x.Status).NotEmpty().WithErrorCode(CommonErrors.Required.Code);
        RuleFor(x => x.Status)
            .Must(status => StudentStatusCodes.TryParse(status, out _))
            .WithErrorCode(CommonErrors.Format.Code)
            .When(x => !string.IsNullOrWhiteSpace(x.Status));

        // KHÔNG validate Version ở đây, có chủ đích — luật 3 của 06-concurrency-control.md §6.3: thiếu thì 409, không phải 400.
    }
}
