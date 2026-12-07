using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.disease_regulation — spec/nong-nghiep/quy-dinh-dich-benh/business-rules.md §6; card docs/contracts/du-an/disease-regulations.md §0. Tên (collation core.vi_vn) + `name_key` (dạng gập)
// với index duy nhất `(tenant_id, name_key) WHERE is_deleted = false` (P2-Q31), lĩnh vực, loài (khoá ngoài thật, không xoá lan), dịch bệnh tuỳ chọn (khoá ngoài thật), tiêu chuẩn tuỳ chọn (22 mã,
// CHECK), mô tả ≤ 1000, cờ Hoạt động. `xmin` là token đồng thời (luật E15). Chưa có cột tệp đính kèm.
internal sealed class DiseaseRegulationConfiguration : IEntityTypeConfiguration<DiseaseRegulation>
{
    public void Configure(EntityTypeBuilder<DiseaseRegulation> builder)
    {
        builder.ToTable("disease_regulation", t =>
        {
            t.HasCheckConstraint("ck_disease_regulation_field", UnitChecks.In("field", [CatalogUnits.FieldCrop]));
            t.HasCheckConstraint("ck_disease_regulation_standard", "standard IS NULL OR " + UnitChecks.In("standard", ProductionStandards.Choices.Codes));
        });
        builder.HasKey(x => x.Id).HasName("pk_disease_regulation");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(DiseaseRegulation.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        // name_key không mang collation: dạng gập bất biến, chỉ phục vụ index duy nhất.
        builder.Property(x => x.NameKey).HasMaxLength(DiseaseRegulation.NameMaxLength).IsRequired();

        builder.Property(x => x.Field).HasMaxLength(CatalogUnits.FieldMaxLength).IsRequired();
        builder.Property(x => x.CropSpeciesId).IsRequired();
        builder.Property(x => x.DiseaseId);
        builder.Property(x => x.Standard).HasMaxLength(ProductionStandards.MaxLength);
        builder.Property(x => x.Description).HasMaxLength(DiseaseRegulation.DescriptionMaxLength).IsRequired();
        builder.Property(x => x.IsActive).IsRequired();

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<CropSpecies>()
            .WithMany()
            .HasForeignKey(x => x.CropSpeciesId)
            .HasConstraintName("fk_disease_regulation_crop_species_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Disease>()
            .WithMany()
            .HasForeignKey(x => x.DiseaseId)
            .HasConstraintName("fk_disease_regulation_disease_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.NameKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_disease_regulation_tenant_name_key_active");

        // Lọc theo loài, dịch bệnh ở danh sách và đếm nơi dùng khi xoá loài, dịch bệnh. Gồm tenant_id (S11-6) và mệnh đề xoá mềm (S11-3).
        builder.HasIndex(x => new { x.TenantId, x.CropSpeciesId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_disease_regulation_tenant_crop_species_active");
        builder.HasIndex(x => new { x.TenantId, x.DiseaseId })
            .HasFilter("disease_id IS NOT NULL AND is_deleted = false")
            .HasDatabaseName("ix_disease_regulation_tenant_disease_active");
    }
}
