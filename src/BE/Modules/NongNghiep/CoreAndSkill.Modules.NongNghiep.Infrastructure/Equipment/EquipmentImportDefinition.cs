using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Equipment;
using CoreAndSkill.Modules.NongNghiep.Domain.Equipment;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Equipment;

// Nhập thiết bị – dụng cụ từ tệp (TDC-US-05, ADR-0158): cột tệp là các tham số của CreateEquipmentCommand — mã, tên, phân loại, đơn vị tính, mô tả. IsActive không là cột
// (bản nhập vào luôn Hoạt động); không cột ảnh. Khoá nhận diện trùng: MÃ.
internal sealed class EquipmentImportDefinition(NongNghiepDbContext db) : CatalogImportDefinition<CreateEquipmentCommand, EquipmentItem>(db)
{
    public override string Type => NongNghiepImportTypes.Equipment;

    public override string FileNamePrefix => "thiet-bi-dung-cu";

    public override IReadOnlyCollection<string> ExcludedProperties => [nameof(CreateEquipmentCommand.IsActive)];
}
