using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Species;

// Nhập loài cây trồng từ tệp (LCT-US-05, ADR-0158): cột tệp là các tham số của CreateCropSpeciesCommand — nhóm (cột tra cứu `cropGroupCode`: MÃ nhóm, CH-BR-10), mã, tên,
// tên khoa học, hai đơn vị, ba số ngày, nguồn trích dẫn, mô tả. IsActive không là cột (bản nhập vào luôn Hoạt động); giai đoạn sinh trưởng không là cột (nhập tay
// sau, CH-BR-10). Khoá nhận diện trùng: MÃ loài.
internal sealed class CropSpeciesImportDefinition(NongNghiepDbContext db) : CatalogImportDefinition<CreateCropSpeciesCommand, CropSpecies>(db)
{
    public override string Type => NongNghiepImportTypes.CropSpecies;

    public override string FileNamePrefix => "loai-cay-trong";

    public override IReadOnlyCollection<string> ExcludedProperties => [nameof(CreateCropSpeciesCommand.IsActive), nameof(CreateCropSpeciesCommand.Stages)];

    public override IReadOnlyList<ImportLookup> Lookups =>
    [
        new ImportLookup(
            nameof(CreateCropSpeciesCommand.CropGroupId),
            "cropGroupCode",
            CropSpeciesErrors.CropGroupNotFound,
            (values, ct) => ResolveCodesAsync(Db.CropGroups, values, ct)),
    ];
}
