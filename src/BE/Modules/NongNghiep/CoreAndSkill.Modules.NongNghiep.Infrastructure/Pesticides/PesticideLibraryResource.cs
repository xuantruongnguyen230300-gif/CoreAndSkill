using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Pesticides;

// Thư viện mẫu của thuốc bảo vệ thực vật (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/pesticides.json` mang các TRƯỜNG PHẲNG của lệnh *Thêm* — `class`, `unit`,
// `dosageForm`, `packageForm`, `distributionForm`, `originCountry`, `citation`, `description`. Thư viện RỖNG ở bản đầu (TBV §8, P1-Q32). Hai việc CHƯA nối vì tệp rỗng: dòng hoạt chất
// của bản mẫu (`…Key` tới hoạt chất — sao kèm bản cha dạng mảng, ADR-0178 quyết định 8) — khi có dữ liệu thật, lượt đó mở rộng; và doanh nghiệp vật tư (thư viện không có doanh nghiệp: bản
// kế thừa để TRỐNG, lỗi "doanh nghiệp bắt buộc" của validator bị bỏ qua ở đây, form Sửa buộc điền). Hộp hiện phân loại và đơn vị tính; lọc theo `class`.
internal sealed class PesticideLibraryResource(NongNghiepDbContext db, IValidator<CreatePesticideCommand> validator)
    : EfLibraryResource<Pesticide>(db)
{
    private static readonly IReadOnlySet<string> IgnoredProperties = new HashSet<string>(StringComparer.Ordinal) { nameof(CreatePesticideCommand.SupplierId) };

    public override string ResourceKey => LibraryResourceKeys.Pesticides;

    public override IReadOnlyList<string> DisplayFields { get; } = ["class", "unit"];

    public override IReadOnlyList<string> FilterFields { get; } = ["class"];

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        var command = new CreatePesticideCommand(
            item.Code,
            item.Name,
            item.GetString("class") ?? string.Empty,
            item.GetString("unit") ?? string.Empty,
            item.GetString("dosageForm"),
            item.GetString("packageForm"),
            item.GetString("distributionForm") ?? string.Empty,
            item.GetString("originCountry") ?? string.Empty,
            Guid.Empty,
            item.GetString("citation"),
            item.GetString("description"));

        return ValidateAndTrackAsync(
            validator,
            command,
            () => Pesticide.Create(
                command.Code,
                command.Name,
                command.Class,
                command.Unit,
                command.DosageForm,
                command.PackageForm,
                command.DistributionForm,
                command.OriginCountry,
                supplierId: null,
                command.Citation,
                command.Description,
                isActive: true,
                ingredients: [],
                targets: []),
            item.Key,
            ct,
            IgnoredProperties);
    }
}
