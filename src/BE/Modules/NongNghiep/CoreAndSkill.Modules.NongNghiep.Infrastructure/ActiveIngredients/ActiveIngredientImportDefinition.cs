using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ActiveIngredients;

// Nhập hoạt chất / thành phần từ tệp (HC-US-05, ADR-0158): cột tệp là các tham số của CreateActiveIngredientCommand — mã, tên, nhóm vật tư, phân loại vật tư, nguồn trích dẫn,
// tình trạng kiểm soát, mô tả (bỏ cột Lĩnh vực — không lưu). IsActive không là cột (bản nhập vào luôn Hoạt động). Khoá nhận diện trùng: MÃ.
internal sealed class ActiveIngredientImportDefinition(NongNghiepDbContext db)
    : CatalogImportDefinition<CreateActiveIngredientCommand, ActiveIngredient>(db)
{
    public override string Type => NongNghiepImportTypes.ActiveIngredient;

    public override string FileNamePrefix => "hoat-chat";

    public override IReadOnlyCollection<string> ExcludedProperties => [nameof(CreateActiveIngredientCommand.IsActive)];
}
