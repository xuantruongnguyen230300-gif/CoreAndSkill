using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.crop_variety — spec/nong-nghiep/giong-cay-trong/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây: loài cha (khoá ngoài
// thật cùng schema, không xoá lan), đơn vị tính, mô tả. Nhóm suy từ loài, KHÔNG có cột (GCT-BR-01). Hình ảnh chưa có ở lượt này.
internal sealed class CropVarietyConfiguration : CatalogEntityConfiguration<CropVariety>
{
    protected override string TableName => "crop_variety";

    protected override void ConfigureTable(TableBuilder<CropVariety> table)
        => table.HasCheckConstraint("ck_crop_variety_unit", UnitChecks.In("unit", CatalogUnits.YieldUnits));

    protected override void ConfigureEntity(EntityTypeBuilder<CropVariety> builder)
    {
        builder.Property(x => x.CropSpeciesId).IsRequired();
        builder.Property(x => x.Unit).HasMaxLength(CatalogUnits.UnitMaxLength).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(CropVariety.DescriptionMaxLength);

        builder.HasOne<CropSpecies>()
            .WithMany()
            .HasForeignKey(x => x.CropSpeciesId)
            .HasConstraintName("fk_crop_variety_crop_species_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Lọc giống theo loài và đếm nơi dùng khi xoá loài. Gồm tenant_id (S11-6) và mệnh đề xoá mềm (S11-3).
        builder.HasIndex(x => new { x.TenantId, x.CropSpeciesId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_crop_variety_tenant_crop_species_active");
    }
}
