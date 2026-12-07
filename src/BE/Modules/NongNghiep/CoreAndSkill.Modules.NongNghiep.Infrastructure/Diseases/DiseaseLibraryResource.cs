using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Diseases;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Diseases;

// Thư viện mẫu của dịch bệnh, dịch hại (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/diseases.json` mang `scientificName`, `pathogenKey` (khoá bản mẫu TÁC NHÂN cha),
// `diseaseLocationKey` (khoá bản mẫu VỊ TRÍ cha), `legalCategory`, `citation`, `description`. Thư viện RỖNG ở bản đầu (DBH §8, P1-Q32) — cơ chế vẫn đủ: hộp trả danh sách rỗng, sao kèm
// bản cha khi có tệp. Hộp hiện tên khoa học và tác nhân, lọc theo `pathogenKey`. Loài mắc bệnh CHƯA nối vào bản mẫu (mảng khoá — `ParentKeyFields` chỉ nhận trường một khoá): lượt có dữ liệu thật mở rộng.
internal sealed class DiseaseLibraryResource(NongNghiepDbContext db, IValidator<CreateDiseaseCommand> validator)
    : EfLibraryResource<Disease>(db)
{
    private const string PathogenKeyField = "pathogenKey";
    private const string LocationKeyField = "diseaseLocationKey";

    public override string ResourceKey => LibraryResourceKeys.Diseases;

    public override IReadOnlyList<string> DisplayFields { get; } = ["scientificName", PathogenKeyField];

    public override IReadOnlyList<string> FilterFields { get; } = [PathogenKeyField];

    public override IReadOnlyDictionary<string, string> ParentKeyFields { get; } = new Dictionary<string, string>
    {
        [PathogenKeyField] = LibraryResourceKeys.Pathogens,
        [LocationKeyField] = LibraryResourceKeys.DiseaseLocations,
    };

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        var command = new CreateDiseaseCommand(
            item.Code,
            item.Name,
            item.GetString("scientificName"),
            parentIds.TryGetValue(PathogenKeyField, out var pathogenId) ? pathogenId : null,
            parentIds.TryGetValue(LocationKeyField, out var locationId) ? locationId : null,
            item.GetString("legalCategory"),
            item.GetString("citation"),
            item.GetString("description"),
            item.GetString("field") ?? "CROP");

        return ValidateAndTrackAsync(
            validator,
            command,
            () => Disease.Create(
                command.Code,
                command.Name,
                command.ScientificName,
                command.Field,
                command.PathogenId,
                command.DiseaseLocationId,
                command.LegalCategory,
                command.Citation,
                command.Description,
                true,
                []),
            item.Key,
            ct);
    }
}
