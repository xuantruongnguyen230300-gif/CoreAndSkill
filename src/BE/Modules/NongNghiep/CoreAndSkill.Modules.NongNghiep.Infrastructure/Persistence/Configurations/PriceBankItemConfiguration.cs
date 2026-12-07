using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.PriceBank;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.price_bank_item — spec/nong-nghiep/ngan-hang-gia/business-rules.md §5. KHÔNG kế thừa CatalogEntityConfiguration (không mã, tên, nguồn). `material_id` là id ĐA HÌNH theo
// `material_type` — không khoá ngoại (spec §5); vật tư đang có giá không xoá được (IN_USE ở handler xoá của vật tư). Duy nhất `(tenant_id, material_type, material_id)` trên bản chưa xoá (NHG-BR-02).
internal sealed class PriceBankItemConfiguration : IEntityTypeConfiguration<PriceBankItem>
{
    public void Configure(EntityTypeBuilder<PriceBankItem> builder)
    {
        builder.ToTable("price_bank_item", table =>
        {
            table.HasCheckConstraint("ck_price_bank_item_material_type", UnitChecks.In("material_type", DiseaseChoices.PriceMaterialGroups.Codes));
            table.HasCheckConstraint("ck_price_bank_item_unit_price", "unit_price >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_price_bank_item");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.MaterialType).HasMaxLength(DiseaseChoices.PriceGroupMaxLength).IsRequired();
        builder.Property(x => x.MaterialId).IsRequired();
        builder.Property(x => x.UnitPrice).HasPrecision(18, 0).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(PriceBankItem.NoteMaxLength);
        builder.Property(x => x.IsActive).IsRequired();

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => new { x.TenantId, x.MaterialType, x.MaterialId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_price_bank_item_tenant_material_active");
    }
}
