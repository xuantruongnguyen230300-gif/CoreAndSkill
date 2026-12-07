using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.crop_group — spec/nong-nghiep/nhom-nuoi-trong/business-rules.md §5. Cột chung, hai ràng buộc duy nhất và ràng buộc `source`, `library_key`
// do CatalogEntityConfiguration dựng; ở đây chỉ cột riêng: lĩnh vực, hai đơn vị, mô tả. Miền giá trị của ba cột chữ giữ bằng ràng buộc CHECK (cùng miền CatalogUnits).
internal sealed class CropGroupConfiguration : CatalogEntityConfiguration<CropGroup>
{
    protected override string TableName => "crop_group";

    protected override void ConfigureTable(TableBuilder<CropGroup> table)
    {
        table.HasCheckConstraint("ck_crop_group_field", $"field IN ('{CatalogUnits.FieldCrop}')");
        table.HasCheckConstraint("ck_crop_group_yield_unit", UnitChecks.In("yield_unit", CatalogUnits.YieldUnits));
        table.HasCheckConstraint("ck_crop_group_base_unit", UnitChecks.In("base_unit", CatalogUnits.BaseUnits));
    }

    protected override void ConfigureEntity(EntityTypeBuilder<CropGroup> builder)
    {
        builder.Property(x => x.Field).HasMaxLength(CatalogUnits.FieldMaxLength).IsRequired();
        builder.Property(x => x.YieldUnit).HasMaxLength(CatalogUnits.UnitMaxLength).IsRequired();
        builder.Property(x => x.BaseUnit).HasMaxLength(CatalogUnits.UnitMaxLength).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(CropGroup.DescriptionMaxLength);
    }
}

// Mệnh đề CHECK `<cột> IN ('a', 'b', …)` từ miền giá trị của CatalogUnits — một chỗ dựng cho mọi bảng danh mục.
internal static class UnitChecks
{
    public static string In(string column, IReadOnlyList<string> allowed)
        => $"{column} IN ({string.Join(", ", allowed.Select(unit => $"'{unit}'"))})";
}
