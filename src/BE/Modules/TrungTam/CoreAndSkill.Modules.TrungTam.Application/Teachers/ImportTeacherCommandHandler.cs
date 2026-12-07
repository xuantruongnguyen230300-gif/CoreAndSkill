using CoreAndSkill.Core.Application.Common;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.TrungTam.Domain.Teachers;
using MediatR;

namespace CoreAndSkill.Modules.TrungTam.Application.Teachers;

internal sealed class ImportTeacherCommandHandler(ITeacherRepository teachers)
    : IRequestHandler<ImportTeacherCommand, Result<CreatedIdDto>>
{
    public async Task<Result<CreatedIdDto>> Handle(ImportTeacherCommand command, CancellationToken ct)
    {
        var names = TeacherImportSubjectNames.Parse(command.SubjectNames);

        // GV-TB-03: một môn ghi hai lần (kể cả khác hoa/thường) — nêu tên của lần ghi sau.
        var seen = new HashSet<string>(StringComparer.Ordinal);
        var repeated = names.Where(name => !seen.Add(TeacherImportSubjectNames.KeyOf(name))).Distinct(StringComparer.OrdinalIgnoreCase).ToList();
        if (repeated.Count > 0)
            return Result.Failure<CreatedIdDto>(TeacherErrors.ImportSubjectRepeated.WithParams(("Names", Join(repeated))));

        // Chỉ tra môn chưa xoá (query filter). Mỗi tên phải khớp ĐÚNG MỘT môn (GV-BR-07): không có → GV-TB-01, từ hai → GV-TB-02, không tự chọn.
        var found = await teachers.FindSubjectIdsByNameKeysAsync(names.Select(TeacherImportSubjectNames.KeyOf).ToList(), ct);

        var missing = names.Where(name => !found.ContainsKey(TeacherImportSubjectNames.KeyOf(name))).ToList();
        if (missing.Count > 0)
            return Result.Failure<CreatedIdDto>(TeacherErrors.ImportSubjectNotFound.WithParams(("Names", Join(missing))));

        var ambiguous = names.Where(name => found[TeacherImportSubjectNames.KeyOf(name)].Count > 1).ToList();
        if (ambiguous.Count > 0)
            return Result.Failure<CreatedIdDto>(TeacherErrors.ImportSubjectAmbiguous.WithParams(("Names", Join(ambiguous))));

        var subjectIds = names.Select(name => found[TeacherImportSubjectNames.KeyOf(name)][0]).ToList();

        var created = Teacher.Create(command.FullName, command.Phone, command.Note, subjectIds);
        if (created.IsFailure)
            return Result.Failure<CreatedIdDto>(created.Error!);

        await teachers.AddAsync(created.Value, ct);
        return Result.Success(new CreatedIdDto(created.Value.Id));
    }

    private static string Join(IEnumerable<string> names) => string.Join(", ", names);
}
