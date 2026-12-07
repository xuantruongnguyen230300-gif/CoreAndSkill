using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.AgriProducts;

// Nhập sản phẩm nông nghiệp từ tệp (SPN-US-05, ADR-0158): cột tệp là các tham số của CreateAgriProductCommand — loài (cột tra cứu `cropSpeciesCode`: MÃ loài, CH-BR-10),
// mã, tên, đơn vị tính. Nhóm suy từ loài nên không có cột; IsActive không là cột. Mỗi dòng một sản phẩm. Khoá nhận diện trùng: MÃ sản phẩm.
internal sealed class AgriProductImportDefinition(NongNghiepDbContext db) : CatalogImportDefinition<CreateAgriProductCommand, AgriProduct>(db)
{
    public override string Type => NongNghiepImportTypes.AgriProduct;

    public override string FileNamePrefix => "san-pham-nong-nghiep";

    public override IReadOnlyCollection<string> ExcludedProperties => [nameof(CreateAgriProductCommand.IsActive)];

    public override IReadOnlyList<ImportLookup> Lookups =>
    [
        new ImportLookup(
            nameof(CreateAgriProductCommand.CropSpeciesId),
            "cropSpeciesCode",
            AgriProductErrors.CropSpeciesNotFound,
            (values, ct) => ResolveCodesAsync(Db.CropSpecies, values, ct)),
    ];
}
