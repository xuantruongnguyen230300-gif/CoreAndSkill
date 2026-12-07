using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Pesticides;

// Nhập thuốc bảo vệ thực vật từ tệp (TBV-US-05, ADR-0158): cột tệp là các tham số của CreatePesticideCommand — mã, tên, phân loại, đơn vị tính, dạng thuốc, dạng đóng gói,
// hình thức lưu hành, xuất xứ, doanh nghiệp vật tư (cột tra cứu `supplierCode`: MÃ doanh nghiệp, CH-BR-10), nguồn trích dẫn, mô tả. IsActive không là cột (bản nhập vào luôn Hoạt
// động); hai bảng con (hoạt chất, đối tượng phòng trừ) không là cột (nhập tay sau, CH-BR-10). Khoá nhận diện trùng: MÃ thuốc.
internal sealed class PesticideImportDefinition(NongNghiepDbContext db) : CatalogImportDefinition<CreatePesticideCommand, Pesticide>(db)
{
    public override string Type => NongNghiepImportTypes.Pesticide;

    public override string FileNamePrefix => "thuoc-bvtv";

    public override IReadOnlyCollection<string> ExcludedProperties =>
        [nameof(CreatePesticideCommand.IsActive), nameof(CreatePesticideCommand.Ingredients), nameof(CreatePesticideCommand.Targets)];

    public override IReadOnlyList<ImportLookup> Lookups =>
    [
        new ImportLookup(
            nameof(CreatePesticideCommand.SupplierId),
            "supplierCode",
            PesticideErrors.SupplierNotFound,
            (values, ct) => ResolveCodesAsync(Db.InputSuppliers, values, ct)),
    ];
}
