using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.CropGroups;

// Thư viện mẫu của nhóm nuôi trồng (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/crop-groups.json` mang `field`, `yieldUnit`, `baseUnit`,
// `description` như lệnh *Thêm*. Nhóm là gốc — không bản cha, hộp không cột phụ và không bộ lọc riêng (NNT-US-04).
internal sealed class CropGroupLibraryResource(NongNghiepDbContext db, IValidator<CreateCropGroupCommand> validator)
    : EfLibraryResource<CropGroup>(db)
{
    public override string ResourceKey => LibraryResourceKeys.CropGroups;

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        var command = new CreateCropGroupCommand(
            item.Code,
            item.Name,
            item.GetString("field") ?? string.Empty,
            item.GetString("yieldUnit") ?? string.Empty,
            item.GetString("baseUnit") ?? string.Empty,
            item.GetString("description"));

        return ValidateAndTrackAsync(
            validator,
            command,
            () => CropGroup.Create(command.Code, command.Name, command.Field, command.YieldUnit, command.BaseUnit, command.Description),
            item.Key,
            ct);
    }
}
