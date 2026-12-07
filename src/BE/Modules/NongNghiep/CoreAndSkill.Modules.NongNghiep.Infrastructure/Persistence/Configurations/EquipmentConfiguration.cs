using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Equipment;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.equipment — spec/nong-nghiep/thiet-bi-dung-cu/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây: phân loại, đơn vị tính
// (12 giá trị), mô tả — miền giữ bằng CHECK cùng MaterialChoices.
internal sealed class EquipmentConfiguration : CatalogEntityConfiguration<EquipmentItem>
{
    protected override string TableName => "equipment";

    protected override void ConfigureTable(TableBuilder<EquipmentItem> table)
    {
        table.HasCheckConstraint("ck_equipment_equipment_class", UnitChecks.In("equipment_class", MaterialChoices.EquipmentClasses.Codes));
        table.HasCheckConstraint("ck_equipment_unit", UnitChecks.In("unit", MaterialChoices.EquipmentUnits.Codes));
    }

    protected override void ConfigureEntity(EntityTypeBuilder<EquipmentItem> builder)
    {
        builder.Property(x => x.EquipmentClass).HasMaxLength(MaterialChoices.EquipmentClassMaxLength).IsRequired();
        builder.Property(x => x.Unit).HasMaxLength(MaterialChoices.UnitMaxLength).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(EquipmentItem.DescriptionMaxLength);
    }
}
