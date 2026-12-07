using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.TrungTam.Application;
using CoreAndSkill.Modules.TrungTam.Application.Students;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Import;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Students;

// Nhập học sinh từ tệp (HS-US-03, ADR-0158): mỗi dòng ánh xạ sang CreateStudentCommand có sẵn — cột tệp là các tham số của lệnh đó (Họ tên bắt buộc; Ngày
// sinh, Lớp phổ thông, Phụ huynh, SĐT phụ huynh, Ghi chú tuỳ chọn). Trạng thái không là cột: học sinh nhập vào luôn `Đang học` (HS-BR-01). Khoá nhận diện
// trùng (HS-BR-07, Q-46): Họ tên + Ngày sinh + SĐT phụ huynh. Bộ lọc đơn vị và xoá mềm áp tự động: chỉ so với học sinh chưa xoá của đơn vị đang nhập.
internal sealed class StudentImportDefinition(TrungTamDbContext db) : ImportDefinition<CreateStudentCommand>
{
    public const string ImportType = TrungTamImportTypes.Student;

    public override string Type => ImportType;

    public override string FileNamePrefix => "hoc-sinh";

    public override string NaturalKey(ImportRawRow row)
        => string.IsNullOrWhiteSpace(row.GetRaw("fullName"))
            ? ImportNaturalKeys.RowFallback(row.RowNumber)
            : ImportNaturalKeys.Of(
                ImportNaturalKeys.Text(row.GetRaw("fullName")),
                ImportNaturalKeys.Date(row.GetRaw("birthDate")),
                ImportNaturalKeys.Text(row.GetRaw("parentPhone")));

    public override async Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct)
    {
        var names = naturalKeys.Select(ImportNaturalKeys.FirstPart).OfType<string>().Distinct().ToList();
        if (names.Count == 0)
            return new HashSet<string>(StringComparer.Ordinal);

        var rows = await db.Students
            .AsNoTracking()
            .Where(s => names.Contains(s.FullName.ToLower()))
            .Select(s => new { s.FullName, s.BirthDate, s.ParentPhone })
            .ToListAsync(ct);

        var wanted = naturalKeys.ToHashSet(StringComparer.Ordinal);
        return rows
            .Select(r => ImportNaturalKeys.Of(
                ImportNaturalKeys.Text(r.FullName), ImportNaturalKeys.Date(r.BirthDate), ImportNaturalKeys.Text(r.ParentPhone)))
            .Where(wanted.Contains)
            .ToHashSet(StringComparer.Ordinal);
    }
}
