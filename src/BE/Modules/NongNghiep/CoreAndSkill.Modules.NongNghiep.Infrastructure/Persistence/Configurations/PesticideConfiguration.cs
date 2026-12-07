using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;
using CoreAndSkill.Modules.NongNghiep.Domain.InputSuppliers;
using CoreAndSkill.Modules.NongNghiep.Domain.Pesticides;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.pesticide — spec/nong-nghiep/thuoc-bvtv/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây: phân loại (13), đơn vị tính (7), dạng
// thuốc, dạng đóng gói (5, tuỳ chọn), hình thức lưu hành, xuất xứ (chữ tự do), doanh nghiệp vật tư (khoá ngoài thật, KHÔNG xoá lan; cột cho phép null vì bản kế thừa từ thư viện để
// trống — bắt buộc do lệnh Thêm / Sửa giữ), nguồn trích dẫn, mô tả — và hai bảng con là con của aggregate.
internal sealed class PesticideConfiguration : CatalogEntityConfiguration<Pesticide>
{
    protected override string TableName => "pesticide";

    protected override void ConfigureTable(TableBuilder<Pesticide> table)
    {
        table.HasCheckConstraint("ck_pesticide_class", UnitChecks.In("class", MaterialChoices.PesticideClasses.Codes));
        table.HasCheckConstraint("ck_pesticide_unit", UnitChecks.In("unit", MaterialChoices.MaterialUnits.Codes));
        table.HasCheckConstraint("ck_pesticide_package_form", "package_form IS NULL OR " + UnitChecks.In("package_form", MaterialChoices.PackageForms.Codes));
        table.HasCheckConstraint("ck_pesticide_distribution_form", UnitChecks.In("distribution_form", MaterialChoices.DistributionForms.Codes));
    }

    protected override void ConfigureEntity(EntityTypeBuilder<Pesticide> builder)
    {
        builder.Property(x => x.Class).HasMaxLength(MaterialChoices.ClassMaxLength).IsRequired();
        builder.Property(x => x.Unit).HasMaxLength(MaterialChoices.UnitMaxLength).IsRequired();
        builder.Property(x => x.DosageForm).HasMaxLength(Pesticide.DosageFormMaxLength);
        builder.Property(x => x.PackageForm).HasMaxLength(MaterialChoices.PackageFormMaxLength);
        builder.Property(x => x.DistributionForm).HasMaxLength(MaterialChoices.DistributionFormMaxLength).IsRequired();
        builder.Property(x => x.OriginCountry).HasMaxLength(MaterialChoices.OriginMaxLength).IsRequired();
        builder.Property(x => x.Citation).HasMaxLength(Pesticide.CitationMaxLength);
        builder.Property(x => x.Description).HasMaxLength(Pesticide.DescriptionMaxLength);

        builder.HasOne<InputSupplier>()
            .WithMany()
            .HasForeignKey(x => x.SupplierId)
            .HasConstraintName("fk_pesticide_supplier_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Hai bảng con là con của aggregate — FK thật cùng schema, không xoá lan: xoá thuốc là xoá mềm cả hai phía.
        builder.HasMany(x => x.Ingredients)
            .WithOne()
            .HasForeignKey(x => x.PesticideId)
            .HasConstraintName("fk_pesticide_ingredient_pesticide_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Ingredients).UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.HasMany(x => x.Targets)
            .WithOne()
            .HasForeignKey(x => x.PesticideId)
            .HasConstraintName("fk_pesticide_target_pesticide_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Targets).UsePropertyAccessMode(PropertyAccessMode.Field);

        // Lọc thuốc theo doanh nghiệp (TBV-US-06) và đếm nơi dùng khi xoá doanh nghiệp. Gồm tenant_id (S11-6) và mệnh đề xoá mềm (S11-3).
        builder.HasIndex(x => new { x.TenantId, x.SupplierId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_pesticide_tenant_supplier_active");
    }
}

// Bảng nong_nghiep.pesticide_ingredient — TBV-BR-03. FK tới pesticide cấu hình ở PesticideConfiguration (phía sở hữu tập con). Không có chỉ mục duy nhất trên (thuốc, hoạt chất):
// lượt Sửa ghi đè dòng theo vị trí và xoá mềm dòng thừa trong cùng lần lưu, mà thứ tự thi hành câu lệnh của EF không bảo đảm xoá trước thêm sau.
internal sealed class PesticideIngredientConfiguration : IEntityTypeConfiguration<PesticideIngredient>
{
    public void Configure(EntityTypeBuilder<PesticideIngredient> builder)
    {
        builder.ToTable("pesticide_ingredient", table =>
        {
            table.HasCheckConstraint("ck_pesticide_ingredient_sort_order", "sort_order >= 1");
            table.HasCheckConstraint("ck_pesticide_ingredient_content", "content IS NULL OR content >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_pesticide_ingredient");

        // Id do ứng dụng sinh (UUID v7) — như dòng con của loài.
        builder.Property(x => x.Id).ValueGeneratedNever();

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.PesticideId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.ActiveIngredientId).IsRequired();
        builder.Property(x => x.Content).HasPrecision(18, 4);
        builder.Property(x => x.Unit).HasMaxLength(MaterialChoices.ContentUnitMaxLength).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ActiveIngredient>()
            .WithMany()
            .HasForeignKey(x => x.ActiveIngredientId)
            .HasConstraintName("fk_pesticide_ingredient_active_ingredient_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Đọc dòng của một thuốc theo thứ tự; đếm nơi dùng khi xoá hoạt chất. Gồm tenant_id và mệnh đề xoá mềm.
        builder.HasIndex(x => new { x.TenantId, x.PesticideId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_pesticide_ingredient_tenant_pesticide_active");
        builder.HasIndex(x => new { x.TenantId, x.ActiveIngredientId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_pesticide_ingredient_tenant_active_ingredient_active");
    }
}

// Bảng nong_nghiep.pesticide_target — TBV-BR-04. `disease_id` có khoá ngoài thật tới nong_nghiep.disease (lượt Danh mục dịch bệnh, script 0005), KHÔNG xoá lan.
internal sealed class PesticideTargetConfiguration : IEntityTypeConfiguration<PesticideTarget>
{
    public void Configure(EntityTypeBuilder<PesticideTarget> builder)
    {
        builder.ToTable("pesticide_target", table =>
        {
            table.HasCheckConstraint("ck_pesticide_target_sort_order", "sort_order >= 1");
            table.HasCheckConstraint("ck_pesticide_target_pre_harvest_days", "pre_harvest_days IS NULL OR pre_harvest_days >= 0");
            table.HasCheckConstraint("ck_pesticide_target_reentry_days", "reentry_days IS NULL OR reentry_days >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_pesticide_target");

        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.PesticideId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.DiseaseId).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<CropGroup>()
            .WithMany()
            .HasForeignKey(x => x.CropGroupId)
            .HasConstraintName("fk_pesticide_target_crop_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<CropSpecies>()
            .WithMany()
            .HasForeignKey(x => x.CropSpeciesId)
            .HasConstraintName("fk_pesticide_target_crop_species_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Disease>()
            .WithMany()
            .HasForeignKey(x => x.DiseaseId)
            .HasConstraintName("fk_pesticide_target_disease_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.PesticideId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_pesticide_target_tenant_pesticide_active");
    }
}
