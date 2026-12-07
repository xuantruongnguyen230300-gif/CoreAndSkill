using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.active_ingredient — spec/nong-nghiep/hoat-chat/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây: nhóm vật tư, phân loại,
// tình trạng kiểm soát (cả ba tuỳ chọn, miền giữ bằng CHECK cùng MaterialChoices), nguồn trích dẫn, mô tả. Phân loại phải thuộc ĐÚNG nhóm — CHECK `ck_active_ingredient_material_class`.
internal sealed class ActiveIngredientConfiguration : CatalogEntityConfiguration<ActiveIngredient>
{
    protected override string TableName => "active_ingredient";

    protected override void ConfigureTable(TableBuilder<ActiveIngredient> table)
    {
        table.HasCheckConstraint("ck_active_ingredient_material_group", "material_group IS NULL OR " + UnitChecks.In("material_group", MaterialChoices.MaterialGroups.Codes));
        table.HasCheckConstraint(
            "ck_active_ingredient_material_class",
            "material_class IS NULL"
            + $" OR (material_group = '{MaterialChoices.GroupPesticide}' AND {UnitChecks.In("material_class", MaterialChoices.PesticideClasses.Codes)})"
            + $" OR (material_group = '{MaterialChoices.GroupFertilizer}' AND {UnitChecks.In("material_class", MaterialChoices.FertilizerClasses.Codes)})");
        table.HasCheckConstraint("ck_active_ingredient_control_status", "control_status IS NULL OR " + UnitChecks.In("control_status", MaterialChoices.ControlStatuses.Codes));
    }

    protected override void ConfigureEntity(EntityTypeBuilder<ActiveIngredient> builder)
    {
        builder.Property(x => x.MaterialGroup).HasMaxLength(MaterialChoices.GroupMaxLength);
        builder.Property(x => x.MaterialClass).HasMaxLength(MaterialChoices.ClassMaxLength);
        builder.Property(x => x.ControlStatus).HasMaxLength(MaterialChoices.ControlStatusMaxLength);
        builder.Property(x => x.Citation).HasMaxLength(ActiveIngredient.CitationMaxLength);
        builder.Property(x => x.Description).HasMaxLength(ActiveIngredient.DescriptionMaxLength);
    }
}
