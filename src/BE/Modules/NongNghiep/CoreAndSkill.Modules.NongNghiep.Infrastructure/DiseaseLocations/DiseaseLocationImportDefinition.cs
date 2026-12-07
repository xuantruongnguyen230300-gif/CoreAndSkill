using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.DiseaseLocations;

// Nhập vị trí gây bệnh từ tệp (VTG-US-05, ADR-0158): cột tệp là các tham số của CreateDiseaseLocationCommand — mã, tên, mô tả. IsActive không là cột (bản nhập vào luôn Hoạt động);
// không cột ảnh. Khoá nhận diện trùng: MÃ vị trí.
internal sealed class DiseaseLocationImportDefinition(NongNghiepDbContext db) : CatalogImportDefinition<CreateDiseaseLocationCommand, DiseaseLocation>(db)
{
    public override string Type => NongNghiepImportTypes.DiseaseLocation;

    public override string FileNamePrefix => "vi-tri-gay-benh";

    public override IReadOnlyCollection<string> ExcludedProperties => [nameof(CreateDiseaseLocationCommand.IsActive)];
}
