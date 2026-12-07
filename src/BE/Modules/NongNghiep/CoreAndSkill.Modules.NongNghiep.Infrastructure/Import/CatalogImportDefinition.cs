using CoreAndSkill.Core.Application.Common.Cqrs;
using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;

// Phần CHUNG của định nghĩa nhập một danh mục (ADR-0158, docs/contracts/du-an/catalog.md §7): khoá nhận diện trùng là MÃ (CH-BR-05) — bỏ khoảng trắng hai đầu, KHÔNG
// phân biệt hoa thường, chỉ so với bản CHƯA XOÁ của đơn vị. Khoá dựng từ giá trị THÔ của ô và từ CodeKey đã lưu bằng CÙNG hàm (CatalogEntity.ToCodeKey), nên
// hai bên chỉ khớp khi chuẩn hoá giống nhau. Lớp con khai Type, FileNamePrefix, ExcludedProperties, Lookups.
internal abstract class CatalogImportDefinition<TCommand, TEntity>(NongNghiepDbContext db) : ImportDefinition<TCommand>
    where TCommand : class, ICommandBase, IBaseRequest
    where TEntity : CatalogEntity
{
    protected NongNghiepDbContext Db { get; } = db;

    public override string NaturalKey(ImportRawRow row)
    {
        var code = row.GetRaw("code");
        return string.IsNullOrWhiteSpace(code)
            ? ImportNaturalKeys.RowFallback(row.RowNumber)
            : ImportNaturalKeys.Of(CatalogEntity.ToCodeKey(code.Trim()));
    }

    public override async Task<IReadOnlySet<string>> FindExistingKeysAsync(IReadOnlyCollection<string> naturalKeys, CancellationToken ct)
    {
        var codeKeys = naturalKeys.Select(ImportNaturalKeys.FirstPart).OfType<string>().Distinct(StringComparer.Ordinal).ToList();
        if (codeKeys.Count == 0)
            return new HashSet<string>(StringComparer.Ordinal);

        var existing = await Db.Set<TEntity>()
            .AsNoTracking()
            .Where(e => codeKeys.Contains(e.CodeKey))
            .Select(e => e.CodeKey)
            .ToListAsync(ct);

        var wanted = naturalKeys.ToHashSet(StringComparer.Ordinal);
        return existing
            .Select(codeKey => ImportNaturalKeys.Of(codeKey))
            .Where(wanted.Contains)
            .ToHashSet(StringComparer.Ordinal);
    }

    // Tra MÃ của bản ghi cha → id (CH-BR-10: ô chọn theo dữ liệu ghi bằng mã). So không phân biệt hoa thường, chỉ bản chưa xoá. Mã không có thì vắng trong kết quả —
    // khung gắn lỗi NotFound của cột tra cứu vào dòng.
    protected static async Task<IReadOnlyDictionary<string, object>> ResolveCodesAsync<TParent>(
        IQueryable<TParent> parents, IReadOnlyCollection<string> values, CancellationToken ct)
        where TParent : CatalogEntity
    {
        var keys = values.Select(value => CatalogEntity.ToCodeKey(value.Trim())).Distinct(StringComparer.Ordinal).ToList();
        var rows = await parents
            .AsNoTracking()
            .Where(parent => keys.Contains(parent.CodeKey))
            .Select(parent => new { parent.CodeKey, parent.Id })
            .ToListAsync(ct);

        var byKey = rows.ToDictionary(row => row.CodeKey, row => (object)row.Id, StringComparer.Ordinal);

        var result = new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase);
        foreach (var value in values)
        {
            if (byKey.TryGetValue(CatalogEntity.ToCodeKey(value.Trim()), out var id))
                result[value] = id;
        }

        return result;
    }
}
