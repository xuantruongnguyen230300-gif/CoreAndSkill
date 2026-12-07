using CoreAndSkill.Core.Application.Import;
using CoreAndSkill.Modules.NongNghiep.Application;
using CoreAndSkill.Modules.NongNghiep.Application.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Domain.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Import;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Pathogens;

// Nhập tác nhân gây hại từ tệp (TNH-US-05, ADR-0158): cột tệp là các tham số của CreatePathogenCommand — mã, tên, tên khoa học, nhóm tác nhân (nhãn hay mã), nguồn trích dẫn, mô tả.
// Field (một giá trị — mặc định `CROP`) và IsActive không là cột; không cột ảnh, tài liệu. Khoá nhận diện trùng: MÃ tác nhân.
internal sealed class PathogenImportDefinition(NongNghiepDbContext db) : CatalogImportDefinition<CreatePathogenCommand, Pathogen>(db)
{
    public override string Type => NongNghiepImportTypes.Pathogen;

    public override string FileNamePrefix => "tac-nhan-gay-hai";

    public override IReadOnlyCollection<string> ExcludedProperties => [nameof(CreatePathogenCommand.Field), nameof(CreatePathogenCommand.IsActive)];
}
