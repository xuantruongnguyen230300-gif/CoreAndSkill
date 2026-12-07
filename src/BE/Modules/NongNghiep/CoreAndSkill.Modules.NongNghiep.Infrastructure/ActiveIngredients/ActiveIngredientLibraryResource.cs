using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.ActiveIngredients;

// Thư viện mẫu của hoạt chất / thành phần (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/active-ingredients.json` mang `materialGroup`, `materialClass`,
// `controlStatus`, `citation`, `description` như lệnh *Thêm*. Thư viện RỖNG ở bản đầu (HC §8, P1-Q32) — cơ chế vẫn đủ: hộp trả danh sách rỗng. Hộp hiện nhóm, phân loại, tình trạng
// kiểm soát; lọc theo `materialGroup`. Không có bản cha.
internal sealed class ActiveIngredientLibraryResource(NongNghiepDbContext db, IValidator<CreateActiveIngredientCommand> validator)
    : EfLibraryResource<ActiveIngredient>(db)
{
    public override string ResourceKey => LibraryResourceKeys.ActiveIngredients;

    public override IReadOnlyList<string> DisplayFields { get; } = ["materialGroup", "materialClass", "controlStatus"];

    public override IReadOnlyList<string> FilterFields { get; } = ["materialGroup"];

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        var command = new CreateActiveIngredientCommand(
            item.Code,
            item.Name,
            item.GetString("materialGroup"),
            item.GetString("materialClass"),
            item.GetString("citation"),
            item.GetString("controlStatus"),
            item.GetString("description"));

        return ValidateAndTrackAsync(
            validator,
            command,
            () => ActiveIngredient.Create(
                command.Code, command.Name, command.MaterialGroup, command.MaterialClass, command.Citation, command.ControlStatus, command.Description),
            item.Key,
            ct);
    }
}
