using CoreAndSkill.Core.Application.Common;
using FluentValidation;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

internal sealed class ImportTeacherCommandValidator : AbstractValidator<ImportTeacherCommand>
{
    public ImportTeacherCommandValidator()
    {
        RuleFor(x => x.FullName).FullNameRules();
        RuleFor(x => x.Phone).OptionalText(TeacherRules.PhoneMaxLength);
        RuleFor(x => x.Note).OptionalText(TeacherRules.NoteMaxLength);

        // Cùng trần số môn với form Thêm (TeacherRules.MaxSubjectIds), đếm theo tên trong ô; mã và tham số MaxItems như MaximumItems của Core.
        RuleFor(x => x.SubjectNames)
            .Must((_, cell, context) =>
            {
                context.MessageFormatter.AppendArgument("MaxItems", TeacherRules.MaxSubjectIds);
                return TeacherImportSubjectNames.Parse(cell).Count <= TeacherRules.MaxSubjectIds;
            })
            .WithErrorCode(CommonErrors.MaxItems.Code);
    }
}
