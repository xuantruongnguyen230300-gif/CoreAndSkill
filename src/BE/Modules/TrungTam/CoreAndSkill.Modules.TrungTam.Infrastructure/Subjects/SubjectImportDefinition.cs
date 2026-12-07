using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.TrungTam.Application;
using CoreAndSkill.Modules.TrungTam.Application.Subjects;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Import;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Subjects;

// Nhập môn học từ tệp (MH-US-04, ADR-0158): cột tệp là các tham số của CreateSubjectCommand — chỉ `Tên` (bắt buộc). Khoá nhận diện trùng (MH-BR-12, Q-46): Tên.
// Đây là ngoại lệ CHỈ của đường nhập: form Thêm vẫn cho trùng tên môn (MH-BR-01, Q-16).
internal sealed class SubjectImportDefinition(TrungTamDbContext db) : ImportDefinition<CreateSubjectCommand>
{
    public const string ImportType = TrungTamImportTypes.Subject;

    public override string Type => ImportType;

    public override string FileNamePrefix => "mon-hoc";

    public override string NaturalKey(ImportRawRow row)
        => string.IsNullOrWhiteSpace(row.GetRaw("name"))
            ? ImportNaturalKeys.RowFallback(row.RowNumber)
            : ImportNaturalKeys.Of(ImportNaturalKeys.Text(row.GetRaw("name")));

    public override async Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct)
    {
        var names = naturalKeys.Select(ImportNaturalKeys.FirstPart).OfType<string>().Distinct().ToList();
        if (names.Count == 0)
            return new HashSet<string>(StringComparer.Ordinal);

        var existing = await db.Subjects
            .AsNoTracking()
            .Where(s => names.Contains(s.Name.ToLower()))
            .Select(s => s.Name)
            .ToListAsync(ct);

        var wanted = naturalKeys.ToHashSet(StringComparer.Ordinal);
        return existing
            .Select(name => ImportNaturalKeys.Of(ImportNaturalKeys.Text(name)))
            .Where(wanted.Contains)
            .ToHashSet(StringComparer.Ordinal);
    }
}
