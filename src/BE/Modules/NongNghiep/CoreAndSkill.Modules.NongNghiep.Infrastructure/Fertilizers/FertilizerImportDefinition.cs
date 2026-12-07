using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Domain.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Fertilizers;

// Nhập phân bón từ tệp (PB-US-05, ADR-0158): cột tệp là các tham số của CreateFertilizerCommand — mã, tên, phân loại, đơn vị tính, dạng phân bón, màu sắc, hình thức lưu hành,
// xuất xứ, doanh nghiệp vật tư (cột tra cứu `supplierCode`: MÃ doanh nghiệp, CH-BR-10), nguồn trích dẫn, mô tả. IsActive không là cột; bảng thành phần không là cột. Khoá
// nhận diện trùng: MÃ phân bón.
internal sealed class FertilizerImportDefinition(NongNghiepDbContext db) : CatalogImportDefinition<CreateFertilizerCommand, Fertilizer>(db)
{
    public override string Type => NongNghiepImportTypes.Fertilizer;

    public override string FileNamePrefix => "phan-bon";

    public override IReadOnlyCollection<string> ExcludedProperties =>
        [nameof(CreateFertilizerCommand.IsActive), nameof(CreateFertilizerCommand.Ingredients)];

    public override IReadOnlyList<ImportLookup> Lookups =>
    [
        new ImportLookup(
            nameof(CreateFertilizerCommand.SupplierId),
            "supplierCode",
            FertilizerErrors.SupplierNotFound,
            (values, ct) => ResolveCodesAsync(Db.InputSuppliers, values, ct)),
    ];
}
