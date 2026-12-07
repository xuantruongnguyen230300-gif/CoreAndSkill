using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Diseases;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Diseases;

// Nhập dịch bệnh, dịch hại từ tệp (DBH-US-05, ADR-0158): cột tệp là các tham số của CreateDiseaseCommand — mã, tên, tên khoa học, tác nhân (cột tra cứu `pathogenCode`: MÃ tác nhân, CH-BR-10),
// vị trí (cột tra cứu `diseaseLocationCode`: MÃ vị trí), danh mục pháp lý, nguồn trích dẫn, mô tả. Field (một giá trị — mặc định `CROP`), IsActive, SpeciesIds không là cột (loài mắc bệnh
// nhập tay sau — CH-BR-10). Khoá nhận diện trùng: MÃ dịch bệnh.
internal sealed class DiseaseImportDefinition(NongNghiepDbContext db) : CatalogImportDefinition<CreateDiseaseCommand, Disease>(db)
{
    public override string Type => NongNghiepImportTypes.Disease;

    public override string FileNamePrefix => "dich-benh-dich-hai";

    public override IReadOnlyCollection<string> ExcludedProperties =>
        [nameof(CreateDiseaseCommand.Field), nameof(CreateDiseaseCommand.IsActive), nameof(CreateDiseaseCommand.SpeciesIds)];

    public override IReadOnlyList<ImportLookup> Lookups =>
    [
        new ImportLookup(
            nameof(CreateDiseaseCommand.PathogenId),
            "pathogenCode",
            DiseaseErrors.PathogenNotFound,
            (values, ct) => ResolveCodesAsync(Db.Pathogens, values, ct)),
        new ImportLookup(
            nameof(CreateDiseaseCommand.DiseaseLocationId),
            "diseaseLocationCode",
            DiseaseErrors.LocationNotFound,
            (values, ct) => ResolveCodesAsync(Db.DiseaseLocations, values, ct)),
    ];
}
