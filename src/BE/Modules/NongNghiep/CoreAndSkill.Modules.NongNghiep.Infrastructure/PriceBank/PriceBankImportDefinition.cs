using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.PriceBank;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.PriceBank;

// Nhập giá từ tệp (NHG-US-04, ADR-0158): cột tệp là các tham số của ImportPriceBankItemCommand — nhóm vật tư (nhãn hay mã), MÃ vật tư, đơn giá, ghi chú; tên, phân loại, đơn vị tính, doanh nghiệp
// suy từ mã nên không là cột; IsActive không là cột (bản nhập vào luôn Hoạt động). Không có cột tra cứu của khung: mã vật tư chỉ có nghĩa TRONG nhóm đã ghi ở cùng dòng nên handler tra.
// Khoá nhận diện trùng: (nhóm, mã vật tư) — vật tư đã có giá, hay đã đúng trước trong tệp, là dòng lỗi (NHG-AC-04.4); giá cũ không đổi.
internal sealed class PriceBankImportDefinition(NongNghiepDbContext db) : ImportDefinition<ImportPriceBankItemCommand>
{
    // Ký tự phân cách của ImportNaturalKeys — chỉ để TÁCH khoá về hai phần ở FindExistingKeysAsync.
    private const char Separator = '\u001f';

    public override string Type => NongNghiepImportTypes.PriceBank;

    public override string FileNamePrefix => "ngan-hang-gia";

    public override IReadOnlyCollection<string> ExcludedProperties => [nameof(ImportPriceBankItemCommand.IsActive)];

    public override string NaturalKey(ImportRawRow row)
    {
        var code = row.GetRaw("materialCode");
        if (string.IsNullOrWhiteSpace(code) || !DiseaseChoices.PriceMaterialGroups.TryNormalize(row.GetRaw("materialGroup"), out var group))
            return ImportNaturalKeys.RowFallback(row.RowNumber);

        return ImportNaturalKeys.Of(group, CatalogEntity.ToCodeKey(code.Trim()));
    }

    public override async Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct)
    {
        var existing = new HashSet<string>(StringComparer.Ordinal);

        var byGroup = naturalKeys
            .Select(key => key.Split(Separator))
            .Where(parts => parts.Length == 3 && DiseaseChoices.PriceMaterialGroups.Codes.Contains(parts[0]))
            .GroupBy(parts => parts[0], parts => parts[1]);

        foreach (var group in byGroup)
        {
            var groupCode = group.Key;
            var codeKeys = group.Distinct(StringComparer.Ordinal).ToList();

            var found = await (
                from p in db.PriceBankItems.AsNoTracking()
                where p.MaterialType == groupCode
                join m in PriceMaterialRows.Query(db, groupCode) on p.MaterialId equals m.Id
                where codeKeys.Contains(m.CodeKey)
                select m.CodeKey).ToListAsync(ct);

            foreach (var codeKey in found)
                existing.Add(ImportNaturalKeys.Of(groupCode, codeKey));
        }

        return existing;
    }
}
