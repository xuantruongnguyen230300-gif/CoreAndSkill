using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Application.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Domain.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Pathogens;

// Thư viện mẫu của tác nhân gây hại (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/pathogens.json` mang `scientificName`, `pathogenGroup`, `field`, `citation`,
// `description` như lệnh *Thêm*. Thư viện RỖNG ở bản đầu (TNH §8, P1-Q32) — cơ chế vẫn đủ. Hộp hiện nhóm tác nhân và tên khoa học, lọc theo nhóm tác nhân; không bản cha.
internal sealed class PathogenLibraryResource(NongNghiepDbContext db, IValidator<CreatePathogenCommand> validator)
    : EfLibraryResource<Pathogen>(db)
{
    public override string ResourceKey => LibraryResourceKeys.Pathogens;

    public override IReadOnlyList<string> DisplayFields { get; } = ["pathogenGroup", "scientificName"];

    public override IReadOnlyList<string> FilterFields { get; } = ["pathogenGroup"];

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        var command = new CreatePathogenCommand(
            item.Code,
            item.Name,
            item.GetString("scientificName"),
            item.GetString("pathogenGroup") ?? string.Empty,
            item.GetString("citation"),
            item.GetString("description"),
            item.GetString("field") ?? "CROP");

        return ValidateAndTrackAsync(
            validator,
            command,
            () => Pathogen.Create(
                command.Code, command.Name, command.ScientificName, command.Field, command.PathogenGroup, command.Citation, command.Description),
            item.Key,
            ct);
    }
}
