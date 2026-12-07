using CoreAndSkill.Core.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Application.Equipment;
using CoreAndSkill.Modules.NongNghiep.Application.Library;
using CoreAndSkill.Modules.NongNghiep.Domain.Equipment;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Library;
using CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence;
using FluentValidation;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Equipment;

// Thư viện mẫu của thiết bị – dụng cụ (ADR-0178 quyết định 9): bản mẫu là phần tử của `ReferenceData/Library/equipment.json` mang `equipmentClass`, `unit`, `description` như lệnh *Thêm*.
// Thư viện RỖNG ở bản đầu (TDC §8, P1-Q32) — cơ chế vẫn đủ: hộp trả danh sách rỗng. Hộp hiện phân loại và đơn vị tính; không bộ lọc riêng, không bản cha.
internal sealed class EquipmentLibraryResource(NongNghiepDbContext db, IValidator<CreateEquipmentCommand> validator)
    : EfLibraryResource<EquipmentItem>(db)
{
    public override string ResourceKey => LibraryResourceKeys.Equipment;

    public override IReadOnlyList<string> DisplayFields { get; } = ["equipmentClass", "unit"];

    public override Task<Result<Guid>> AddAsync(SampleLibraryItem item, IReadOnlyDictionary<string, Guid> parentIds, CancellationToken ct)
    {
        var command = new CreateEquipmentCommand(
            item.Code,
            item.Name,
            item.GetString("equipmentClass") ?? string.Empty,
            item.GetString("unit") ?? string.Empty,
            item.GetString("description"));

        return ValidateAndTrackAsync(
            validator,
            command,
            () => EquipmentItem.Create(command.Code, command.Name, command.EquipmentClass, command.Unit, command.Description),
            item.Key,
            ct);
    }
}
