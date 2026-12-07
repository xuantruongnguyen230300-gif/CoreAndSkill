using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Domain.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Fertilizers;

// Thư viện mẫu của phân bón (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/fertilizers.json` mang các TRƯỜNG PHẲNG của lệnh *Thêm* — `class`, `unit`,
// `dosageForm`, `color`, `distributionForm`, `originCountry`, `citation`, `description`. Thư viện RỖNG ở bản đầu (PB §8, P1-Q32). Dòng thành phần của bản mẫu (`…Key` tới hoạt chất /
// thành phần) và doanh nghiệp vật tư CHƯA nối — lý do và cách xử lý như PesticideLibraryResource. Hộp hiện phân loại và đơn vị tính; lọc theo `class`.
internal sealed class FertilizerLibraryResource(NongNghiepDbContext db, IValidator<CreateFertilizerCommand> validator)
    : EfLibraryResource<Fertilizer>(db)
{
    private static readonly IReadOnlySet<string> IgnoredProperties = new HashSet<string>(StringComparer.Ordinal) { nameof(CreateFertilizerCommand.SupplierId) };

    public override string ResourceKey => LibraryResourceKeys.Fertilizers;

    public override IReadOnlyList<string> DisplayFields { get; } = ["class", "unit"];

    public override IReadOnlyList<string> FilterFields { get; } = ["class"];

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        var command = new CreateFertilizerCommand(
            item.Code,
            item.Name,
            item.GetString("class") ?? string.Empty,
            item.GetString("unit") ?? string.Empty,
            item.GetString("dosageForm"),
            item.GetString("color"),
            item.GetString("distributionForm") ?? string.Empty,
            item.GetString("originCountry") ?? string.Empty,
            Guid.Empty,
            item.GetString("citation"),
            item.GetString("description"));

        return ValidateAndTrackAsync(
            validator,
            command,
            () => Fertilizer.Create(
                command.Code,
                command.Name,
                command.Class,
                command.Unit,
                command.DosageForm,
                command.Color,
                command.DistributionForm,
                command.OriginCountry,
                supplierId: null,
                command.Citation,
                command.Description,
                isActive: true,
                ingredients: []),
            item.Key,
            ct,
            IgnoredProperties);
    }
}
