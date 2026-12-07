using System.Text.Json;
using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Species;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Species;

// Thư viện mẫu của loài cây trồng (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/crop-species.json` mang `scientificName`, `yieldUnit`, `baseUnit`,
// `cropGroupKey` (khoá bản mẫu NHÓM cha) và các ô tuỳ chọn như lệnh *Thêm*. Thời gian sinh trưởng, giai đoạn không có trong thư viện (LCT §8). Hộp hiện thêm
// tên khoa học và nhóm (LCT-AC-04.6), lọc theo `cropGroupKey`. Bản cha là nhóm: sao loài mà đơn vị chưa có nhóm thì sao luôn nhóm (LCT-AC-08.1).
internal sealed class CropSpeciesLibraryResource(NongNghiepDbContext db, IValidator<CreateCropSpeciesCommand> validator)
    : EfLibraryResource<CropSpecies>(db)
{
    private const string CropGroupKeyField = "cropGroupKey";

    public override string ResourceKey => LibraryResourceKeys.CropSpecies;

    public override IReadOnlyList<string> DisplayFields { get; } = ["scientificName", CropGroupKeyField];

    public override IReadOnlyList<string> FilterFields { get; } = [CropGroupKeyField];

    public override IReadOnlyDictionary<string, string> ParentKeyFields { get; }
        = new Dictionary<string, string> { [CropGroupKeyField] = LibraryResourceKeys.CropGroups };

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        // Bản cha do lệnh sao chép dựng trước và đưa vào parentIds; thiếu là Guid.Empty để validator của lệnh báo REQUIRED.
        var command = new CreateCropSpeciesCommand(
            parentIds.GetValueOrDefault(CropGroupKeyField),
            item.Code,
            item.Name,
            item.GetString("scientificName"),
            item.GetString("yieldUnit") ?? string.Empty,
            item.GetString("baseUnit") ?? string.Empty,
            Days(item, "growthDays"),
            Days(item, "harvestDays"),
            Days(item, "restDays"),
            item.GetString("citation"),
            item.GetString("description"));

        return ValidateAndTrackAsync(
            validator,
            command,
            () => CropSpecies.Create(
                command.CropGroupId,
                command.Code,
                command.Name,
                command.ScientificName,
                command.YieldUnit,
                command.BaseUnit,
                command.GrowthDays,
                command.HarvestDays,
                command.RestDays,
                command.Citation,
                command.Description,
                isActive: true,
                stages: []),
            item.Key,
            ct);
    }

    private static int? Days(SampleLibraryItem item, string field)
        => item.Data.TryGetProperty(field, out var value) && value.ValueKind == JsonValueKind.Number && value.TryGetInt32(out var days) ? days : null;
}
