using CoreAndSkill.Modules.NongNghiep.Domain.ActiveIngredients;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Fertilizers;
using CoreAndSkill.Modules.NongNghiep.Domain.InputSuppliers;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.fertilizer — spec/nong-nghiep/phan-bon/business-rules.md §5. Cột chung do CatalogEntityConfiguration dựng; ở đây: phân loại (5), đơn vị tính (7), dạng
// phân bón, màu sắc, hình thức lưu hành, xuất xứ, doanh nghiệp vật tư (khoá ngoài thật, không xoá lan, cột cho phép null như thuốc), nguồn trích dẫn, mô tả — và bảng
// thành phần là con của aggregate.
internal sealed class FertilizerConfiguration : CatalogEntityConfiguration<Fertilizer>
{
    protected override string TableName => "fertilizer";

    protected override void ConfigureTable(TableBuilder<Fertilizer> table)
    {
        table.HasCheckConstraint("ck_fertilizer_class", UnitChecks.In("class", MaterialChoices.FertilizerClasses.Codes));
        table.HasCheckConstraint("ck_fertilizer_unit", UnitChecks.In("unit", MaterialChoices.MaterialUnits.Codes));
        table.HasCheckConstraint("ck_fertilizer_distribution_form", UnitChecks.In("distribution_form", MaterialChoices.DistributionForms.Codes));
    }

    protected override void ConfigureEntity(EntityTypeBuilder<Fertilizer> builder)
    {
        builder.Property(x => x.Class).HasMaxLength(MaterialChoices.ClassMaxLength).IsRequired();
        builder.Property(x => x.Unit).HasMaxLength(MaterialChoices.UnitMaxLength).IsRequired();
        builder.Property(x => x.DosageForm).HasMaxLength(Fertilizer.DosageFormMaxLength);
        builder.Property(x => x.Color).HasMaxLength(Fertilizer.ColorMaxLength);
        builder.Property(x => x.DistributionForm).HasMaxLength(MaterialChoices.DistributionFormMaxLength).IsRequired();
        builder.Property(x => x.OriginCountry).HasMaxLength(MaterialChoices.OriginMaxLength).IsRequired();
        builder.Property(x => x.Citation).HasMaxLength(Fertilizer.CitationMaxLength);
        builder.Property(x => x.Description).HasMaxLength(Fertilizer.DescriptionMaxLength);

        builder.HasOne<InputSupplier>()
            .WithMany()
            .HasForeignKey(x => x.SupplierId)
            .HasConstraintName("fk_fertilizer_supplier_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(x => x.Ingredients)
            .WithOne()
            .HasForeignKey(x => x.FertilizerId)
            .HasConstraintName("fk_fertilizer_ingredient_fertilizer_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Ingredients).UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.HasIndex(x => new { x.TenantId, x.SupplierId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_fertilizer_tenant_supplier_active");
    }
}

// Bảng nong_nghiep.fertilizer_ingredient — PB-BR-03. FK tới fertilizer cấu hình ở FertilizerConfiguration. Không có chỉ mục duy nhất trên (phân bón, thành phần) — lý do như
// pesticide_ingredient.
internal sealed class FertilizerIngredientConfiguration : IEntityTypeConfiguration<FertilizerIngredient>
{
    public void Configure(EntityTypeBuilder<FertilizerIngredient> builder)
    {
        builder.ToTable("fertilizer_ingredient", table =>
        {
            table.HasCheckConstraint("ck_fertilizer_ingredient_sort_order", "sort_order >= 1");
            table.HasCheckConstraint("ck_fertilizer_ingredient_content", "content IS NULL OR content >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_fertilizer_ingredient");

        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.FertilizerId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.ActiveIngredientId).IsRequired();
        builder.Property(x => x.Content).HasPrecision(18, 4);
        builder.Property(x => x.Unit).HasMaxLength(MaterialChoices.ContentUnitMaxLength).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ActiveIngredient>()
            .WithMany()
            .HasForeignKey(x => x.ActiveIngredientId)
            .HasConstraintName("fk_fertilizer_ingredient_active_ingredient_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.FertilizerId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_fertilizer_ingredient_tenant_fertilizer_active");
        builder.HasIndex(x => new { x.TenantId, x.ActiveIngredientId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_fertilizer_ingredient_tenant_active_ingredient_active");
    }
}
