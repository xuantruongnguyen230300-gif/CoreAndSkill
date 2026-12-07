using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.DiseaseLocations;

// Thư viện mẫu của vị trí gây bệnh (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/disease-locations.json` mang `description` như lệnh *Thêm*. Thư viện RỖNG
// ở bản đầu (VTG §8, P1-Q32) — cơ chế vẫn đủ. Vị trí là gốc: không bản cha, hộp không cột phụ và không bộ lọc riêng.
internal sealed class DiseaseLocationLibraryResource(NongNghiepDbContext db, IValidator<CreateDiseaseLocationCommand> validator)
    : EfLibraryResource<DiseaseLocation>(db)
{
    public override string ResourceKey => LibraryResourceKeys.DiseaseLocations;

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        var command = new CreateDiseaseLocationCommand(item.Code, item.Name, item.GetString("description"));

        return ValidateAndTrackAsync(
            validator,
            command,
            () => DiseaseLocation.Create(command.Code, command.Name, command.Description),
            item.Key,
            ct);
    }
}
