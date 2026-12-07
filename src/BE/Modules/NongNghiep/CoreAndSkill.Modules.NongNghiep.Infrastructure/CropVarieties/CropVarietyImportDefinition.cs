using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Domain.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.CropVarieties;

// Nhập giống cây trồng từ tệp (GCT-US-05, ADR-0158): cột tệp là các tham số của CreateCropVarietyCommand — loài (cột tra cứu `cropSpeciesCode`: MÃ loài, CH-BR-10), mã, tên,
// đơn vị tính, mô tả. Nhóm suy từ loài nên không có cột; IsActive không là cột; không cột ảnh. Khoá nhận diện trùng: MÃ giống.
internal sealed class CropVarietyImportDefinition(NongNghiepDbContext db) : CatalogImportDefinition<CreateCropVarietyCommand, CropVariety>(db)
{
    public override string Type => NongNghiepImportTypes.CropVariety;

    public override string FileNamePrefix => "giong-cay-trong";

    public override IReadOnlyCollection<string> ExcludedProperties => [nameof(CreateCropVarietyCommand.IsActive)];

    public override IReadOnlyList<ImportLookup> Lookups =>
    [
        new ImportLookup(
            nameof(CreateCropVarietyCommand.CropSpeciesId),
            "cropSpeciesCode",
            CropVarietyErrors.CropSpeciesNotFound,
            (values, ct) => ResolveCodesAsync(Db.CropSpecies, values, ct)),
    ];
}
