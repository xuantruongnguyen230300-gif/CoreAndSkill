using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.agri_product — spec/nong-nghiep/san-pham-nong-nghiep/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây: loài cha
// (khoá ngoài thật cùng schema, không xoá lan) và đơn vị tính. Nhóm và lĩnh vực suy từ loài, KHÔNG có cột (SPN-BR-01).
internal sealed class AgriProductConfiguration : CatalogEntityConfiguration<AgriProduct>
{
    protected override string TableName => "agri_product";

    protected override void ConfigureTable(TableBuilder<AgriProduct> table)
        => table.HasCheckConstraint("ck_agri_product_unit", UnitChecks.In("unit", CatalogUnits.YieldUnits));

    protected override void ConfigureEntity(EntityTypeBuilder<AgriProduct> builder)
    {
        builder.Property(x => x.CropSpeciesId).IsRequired();
        builder.Property(x => x.Unit).HasMaxLength(CatalogUnits.UnitMaxLength).IsRequired();

        builder.HasOne<CropSpecies>()
            .WithMany()
            .HasForeignKey(x => x.CropSpeciesId)
            .HasConstraintName("fk_agri_product_crop_species_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Lọc sản phẩm theo loài và đếm nơi dùng khi xoá loài. Gồm tenant_id (S11-6) và mệnh đề xoá mềm (S11-3).
        builder.HasIndex(x => new { x.TenantId, x.CropSpeciesId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_agri_product_tenant_crop_species_active");
    }
}
