using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Domain.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.CropVarieties;

// Thư viện mẫu của giống cây trồng (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/crop-varieties.json` mang `unit`, `cropSpeciesKey` (khoá bản mẫu LOÀI cha)
// và `description`. Thư viện RỖNG ở bản đầu (GCT §8, P1-Q32) — cơ chế vẫn đủ: hộp trả danh sách rỗng, đủ bản cha–con khi có tệp. Hộp hiện đơn vị tính, loài và nhóm,
// lọc theo `cropGroupKey` và `cropSpeciesKey`.
internal sealed class CropVarietyLibraryResource(NongNghiepDbContext db, IValidator<CreateCropVarietyCommand> validator)
    : EfLibraryResource<CropVariety>(db)
{
    private const string CropSpeciesKeyField = "cropSpeciesKey";

    public override string ResourceKey => LibraryResourceKeys.CropVarieties;

    public override IReadOnlyList<string> DisplayFields { get; } = ["unit", CropSpeciesKeyField, "cropGroupKey"];

    public override IReadOnlyList<string> FilterFields { get; } = ["cropGroupKey", CropSpeciesKeyField];

    public override IReadOnlyDictionary<string, string> ParentKeyFields { get; }
        = new Dictionary<string, string> { [CropSpeciesKeyField] = LibraryResourceKeys.CropSpecies };

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        var command = new CreateCropVarietyCommand(
            parentIds.GetValueOrDefault(CropSpeciesKeyField),
            item.Code,
            item.Name,
            item.GetString("unit") ?? string.Empty,
            item.GetString("description"));

        return ValidateAndTrackAsync(
            validator,
            command,
            () => CropVariety.Create(command.CropSpeciesId, command.Code, command.Name, command.Unit, command.Description),
            item.Key,
            ct);
    }
}
