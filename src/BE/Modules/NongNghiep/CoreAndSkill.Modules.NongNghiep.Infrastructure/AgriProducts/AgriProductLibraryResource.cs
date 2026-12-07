using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.AgriProducts;

// Thư viện mẫu của sản phẩm nông nghiệp (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/agri-products.json` mang `unit` và `cropSpeciesKey` (khoá bản mẫu
// LOÀI cha). Hộp hiện đơn vị tính, loài và nhóm của loài (SPN-AC-04…), lọc theo `cropGroupKey` (suy qua loài mẫu) và `cropSpeciesKey`. Bản cha là loài, rồi nhóm của loài:
// sao sản phẩm khi đơn vị chưa có loài thì sao luôn loài và nhóm trong cùng giao dịch (SPN-AC-08.1).
internal sealed class AgriProductLibraryResource(NongNghiepDbContext db, IValidator<CreateAgriProductCommand> validator)
    : EfLibraryResource<AgriProduct>(db)
{
    private const string CropSpeciesKeyField = "cropSpeciesKey";

    public override string ResourceKey => LibraryResourceKeys.AgriProducts;

    public override IReadOnlyList<string> DisplayFields { get; } = ["unit", CropSpeciesKeyField, "cropGroupKey"];

    public override IReadOnlyList<string> FilterFields { get; } = ["cropGroupKey", CropSpeciesKeyField];

    public override IReadOnlyDictionary<string, string> ParentKeyFields { get; }
        = new Dictionary<string, string> { [CropSpeciesKeyField] = LibraryResourceKeys.CropSpecies };

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        var command = new CreateAgriProductCommand(
            parentIds.GetValueOrDefault(CropSpeciesKeyField),
            item.Code,
            item.Name,
            item.GetString("unit") ?? string.Empty);

        return ValidateAndTrackAsync(
            validator,
            command,
            () => AgriProduct.Create(command.CropSpeciesId, command.Code, command.Name, command.Unit),
            item.Key,
            ct);
    }
}
