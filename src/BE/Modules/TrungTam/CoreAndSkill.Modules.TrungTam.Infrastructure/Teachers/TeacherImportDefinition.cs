using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.TrungTam.Application;
using CoreAndSkill.Modules.TrungTam.Application.Teachers;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Import;
using CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Teachers;

// Nhập giáo viên từ tệp (GV-US-03, ADR-0158): cột tệp là các tham số của ImportTeacherCommand — Họ tên (bắt buộc), SĐT, Môn dạy, Ghi chú. Môn dạy là chữ: tên
// môn ngăn bằng dấu phẩy, handler của lệnh đổi sang id (GV-BR-07, Q-47) và báo ba lỗi có nêu tên môn mà một cột tra cứu của khung nhập không nói được. Trạng
// thái không là cột: giáo viên nhập vào luôn `Đang dạy` (GV-BR-02). Khoá nhận diện trùng (GV-BR-08, Q-46): Họ tên + SĐT.
internal sealed class TeacherImportDefinition(TrungTamDbContext db) : ImportDefinition<ImportTeacherCommand>
{
    public const string ImportType = TrungTamImportTypes.Teacher;

    public override string Type => ImportType;

    public override string FileNamePrefix => "giao-vien";

    public override string NaturalKey(ImportRawRow row)
        => string.IsNullOrWhiteSpace(row.GetRaw("fullName"))
            ? ImportNaturalKeys.RowFallback(row.RowNumber)
            : ImportNaturalKeys.Of(ImportNaturalKeys.Text(row.GetRaw("fullName")), ImportNaturalKeys.Text(row.GetRaw("phone")));

    public override async Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct)
    {
        var names = naturalKeys.Select(ImportNaturalKeys.FirstPart).OfType<string>().Distinct().ToList();
        if (names.Count == 0)
            return new HashSet<string>(StringComparer.Ordinal);

        var rows = await db.Teachers
            .AsNoTracking()
            .Where(t => names.Contains(t.FullName.ToLower()))
            .Select(t => new { t.FullName, t.Phone })
            .ToListAsync(ct);

        var wanted = naturalKeys.ToHashSet(StringComparer.Ordinal);
        return rows
            .Select(r => ImportNaturalKeys.Of(ImportNaturalKeys.Text(r.FullName), ImportNaturalKeys.Text(r.Phone)))
            .Where(wanted.Contains)
            .ToHashSet(StringComparer.Ordinal);
    }
}
