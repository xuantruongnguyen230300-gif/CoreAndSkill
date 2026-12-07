using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.crop_species — spec/nong-nghiep/loai-cay-trong/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây: nhóm cha (khoá ngoài
// thật cùng schema, không xoá lan), tên khoa học, hai đơn vị, ba số ngày (≥ 0), nguồn trích dẫn, mô tả — và giai đoạn sinh trưởng là con của aggregate.
internal sealed class CropSpeciesConfiguration : CatalogEntityConfiguration<CropSpecies>
{
    protected override string TableName => "crop_species";

    protected override void ConfigureTable(TableBuilder<CropSpecies> table)
    {
        table.HasCheckConstraint("ck_crop_species_yield_unit", UnitChecks.In("yield_unit", CatalogUnits.YieldUnits));
        table.HasCheckConstraint("ck_crop_species_base_unit", UnitChecks.In("base_unit", CatalogUnits.BaseUnits));
        table.HasCheckConstraint("ck_crop_species_growth_days", "growth_days IS NULL OR growth_days >= 0");
        table.HasCheckConstraint("ck_crop_species_harvest_days", "harvest_days IS NULL OR harvest_days >= 0");
        table.HasCheckConstraint("ck_crop_species_rest_days", "rest_days IS NULL OR rest_days >= 0");
    }

    protected override void ConfigureEntity(EntityTypeBuilder<CropSpecies> builder)
    {
        builder.Property(x => x.CropGroupId).IsRequired();
        builder.Property(x => x.ScientificName).HasMaxLength(CropSpecies.ScientificNameMaxLength);
        builder.Property(x => x.YieldUnit).HasMaxLength(CatalogUnits.UnitMaxLength).IsRequired();
        builder.Property(x => x.BaseUnit).HasMaxLength(CatalogUnits.UnitMaxLength).IsRequired();
        builder.Property(x => x.Citation).HasMaxLength(CropSpecies.CitationMaxLength);
        builder.Property(x => x.Description).HasMaxLength(CropSpecies.DescriptionMaxLength);

        // Nhóm cha — khoá ngoài thật, KHÔNG xoá lan: nhóm còn loài thì handler chặn xoá (IN_USE); xoá nhóm là xoá mềm.
        builder.HasOne<CropGroup>()
            .WithMany()
            .HasForeignKey(x => x.CropGroupId)
            .HasConstraintName("fk_crop_species_crop_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Giai đoạn là con của aggregate — FK thật cùng schema, không xoá lan: xoá loài là xoá mềm cả hai phía.
        builder.HasMany(x => x.Stages)
            .WithOne()
            .HasForeignKey(x => x.CropSpeciesId)
            .HasConstraintName("fk_crop_species_stage_crop_species_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Stages).UsePropertyAccessMode(PropertyAccessMode.Field);

        // Lọc loài theo nhóm (LCT-US-06) và đếm nơi dùng khi xoá nhóm. Gồm tenant_id (S11-6) và mệnh đề xoá mềm (S11-3).
        builder.HasIndex(x => new { x.TenantId, x.CropGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_crop_species_tenant_crop_group_active");
    }
}
