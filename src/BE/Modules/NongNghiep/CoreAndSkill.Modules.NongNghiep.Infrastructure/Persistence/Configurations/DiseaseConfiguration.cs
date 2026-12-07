using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseLocations;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;
using CoreAndSkill.Modules.NongNghiep.Domain.Pathogens;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.disease — spec/nong-nghiep/dich-benh-dich-hai/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây: tên khoa học, lĩnh vực, tác nhân và vị trí gây bệnh
// (khoá ngoài thật cùng schema, KHÔNG xoá lan; cột cho phép null), danh mục pháp lý (12 mã, CHECK, tuỳ chọn), nguồn trích dẫn, mô tả — và bảng con loài mắc bệnh. Nhóm tác nhân, nhóm nuôi
// trồng KHÔNG có cột (chỉ là bộ lọc ở form). Hình ảnh, tài liệu pdf chưa có ở lượt này.
internal sealed class DiseaseConfiguration : CatalogEntityConfiguration<Disease>
{
    protected override string TableName => "disease";

    protected override void ConfigureTable(TableBuilder<Disease> table)
    {
        table.HasCheckConstraint("ck_disease_field", $"field IN ('{CatalogUnits.FieldCrop}')");
        table.HasCheckConstraint("ck_disease_legal_category", "legal_category IS NULL OR " + UnitChecks.In("legal_category", DiseaseChoices.LegalCategories.Codes));
    }

    protected override void ConfigureEntity(EntityTypeBuilder<Disease> builder)
    {
        builder.Property(x => x.ScientificName).HasMaxLength(Disease.ScientificNameMaxLength);
        builder.Property(x => x.Field).HasMaxLength(CatalogUnits.FieldMaxLength).IsRequired();
        builder.Property(x => x.LegalCategory).HasMaxLength(DiseaseChoices.LegalCategoryMaxLength);
        builder.Property(x => x.Citation).HasMaxLength(Disease.CitationMaxLength);
        builder.Property(x => x.Description).HasMaxLength(Disease.DescriptionMaxLength);

        builder.HasOne<Pathogen>()
            .WithMany()
            .HasForeignKey(x => x.PathogenId)
            .HasConstraintName("fk_disease_pathogen_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<DiseaseLocation>()
            .WithMany()
            .HasForeignKey(x => x.DiseaseLocationId)
            .HasConstraintName("fk_disease_disease_location_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Bảng loài là con của aggregate — FK thật cùng schema, không xoá lan: xoá dịch bệnh là xoá mềm cả hai phía.
        builder.HasMany(x => x.Species)
            .WithOne()
            .HasForeignKey(x => x.DiseaseId)
            .HasConstraintName("fk_disease_species_disease_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Species).UsePropertyAccessMode(PropertyAccessMode.Field);

        // Lọc dịch bệnh theo tác nhân, vị trí và đếm nơi dùng khi xoá tác nhân, vị trí. Gồm tenant_id (S11-6) và mệnh đề xoá mềm (S11-3).
        builder.HasIndex(x => new { x.TenantId, x.PathogenId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_disease_tenant_pathogen_active");
        builder.HasIndex(x => new { x.TenantId, x.DiseaseLocationId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_disease_tenant_disease_location_active");
    }
}

// Bảng nong_nghiep.disease_species — loài mắc bệnh. FK tới disease cấu hình ở DiseaseConfiguration (phía sở hữu tập con). Không có chỉ mục duy nhất trên (dịch bệnh, loài): lượt Sửa ghi đè
// dòng theo vị trí và xoá mềm dòng thừa trong cùng lần lưu, mà thứ tự thi hành câu lệnh của EF không bảo đảm xoá trước thêm sau.
internal sealed class DiseaseSpeciesConfiguration : IEntityTypeConfiguration<DiseaseSpecies>
{
    public void Configure(EntityTypeBuilder<DiseaseSpecies> builder)
    {
        builder.ToTable("disease_species", table => table.HasCheckConstraint("ck_disease_species_sort_order", "sort_order >= 1"));
        builder.HasKey(x => x.Id).HasName("pk_disease_species");

        // Id do ứng dụng sinh (UUID v7) — như dòng con của loài.
        builder.Property(x => x.Id).ValueGeneratedNever();

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.DiseaseId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.CropSpeciesId).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<CropSpecies>()
            .WithMany()
            .HasForeignKey(x => x.CropSpeciesId)
            .HasConstraintName("fk_disease_species_crop_species_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Đọc loài của một dịch bệnh theo thứ tự; lọc dịch bệnh theo loài. Gồm tenant_id và mệnh đề xoá mềm.
        builder.HasIndex(x => new { x.TenantId, x.DiseaseId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_disease_species_tenant_disease_active");
        builder.HasIndex(x => new { x.TenantId, x.CropSpeciesId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_disease_species_tenant_crop_species_active");
    }
}
