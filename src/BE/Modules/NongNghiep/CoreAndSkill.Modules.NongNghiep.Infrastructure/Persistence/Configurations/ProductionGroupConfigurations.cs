using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.production_group — spec/nong-nghiep/nhom-san-xuat/business-rules.md §5. Cột chung do OrganizationEntityConfiguration dựng; ở đây: lĩnh vực, tiêu chuẩn
// (22 mã, CHECK), loài và sản phẩm chính (khoá ngoài thật cùng schema, không xoá lan), mã số vùng trồng, công khai, kinh độ / vĩ độ numeric(9,6), địa chỉ năm cột.
// Không có cột số nông hộ, diện tích, năng lực — tính khi đọc.
internal sealed class ProductionGroupConfiguration : OrganizationEntityConfiguration<ProductionGroup>
{
    protected override string TableName => "production_group";

    protected override void ConfigureTable(TableBuilder<ProductionGroup> table)
    {
        table.HasCheckConstraint("ck_production_group_field", UnitChecks.In("field", [CatalogUnits.FieldCrop]));
        table.HasCheckConstraint("ck_production_group_standard", UnitChecks.In("standard", ProductionStandards.Choices.Codes));
        table.HasCheckConstraint("ck_production_group_longitude", "longitude BETWEEN -180 AND 180");
        table.HasCheckConstraint("ck_production_group_latitude", "latitude BETWEEN -90 AND 90");
    }

    protected override void ConfigureEntity(EntityTypeBuilder<ProductionGroup> builder)
    {
        builder.Property(x => x.Field).HasMaxLength(CatalogUnits.FieldMaxLength).IsRequired();
        builder.Property(x => x.Standard).HasMaxLength(ProductionStandards.MaxLength).IsRequired();
        builder.Property(x => x.CropSpeciesId).IsRequired();
        builder.Property(x => x.MainProductId).IsRequired();
        builder.Property(x => x.PlantingAreaCode).HasMaxLength(ProductionGroup.PlantingAreaCodeMaxLength);
        builder.Property(x => x.IsPublic).IsRequired();
        builder.Property(x => x.Longitude).HasPrecision(9, 6).IsRequired();
        builder.Property(x => x.Latitude).HasPrecision(9, 6).IsRequired();

        builder.MapAddress(x => x.Address);

        builder.HasOne<CropSpecies>()
            .WithMany()
            .HasForeignKey(x => x.CropSpeciesId)
            .HasConstraintName("fk_production_group_crop_species_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<AgriProduct>()
            .WithMany()
            .HasForeignKey(x => x.MainProductId)
            .HasConstraintName("fk_production_group_main_product_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Lọc nhóm theo loài và đếm nơi dùng khi xoá loài, sản phẩm. Gồm tenant_id (S11-6) và mệnh đề xoá mềm (S11-3).
        builder.HasIndex(x => new { x.TenantId, x.CropSpeciesId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_production_group_tenant_crop_species_active");
        builder.HasIndex(x => new { x.TenantId, x.MainProductId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_production_group_tenant_main_product_active");
    }
}

// Bảng nong_nghiep.household — spec/nong-nghiep/nong-ho/business-rules.md §5. Cột chung do OrganizationEntityConfiguration dựng; ở đây: sáu trường hồ sơ cộng SĐT
// (CHECK dạng SĐT và giới tính), nhóm sản xuất (khoá ngoài thật, không xoá lan, CỘT CHO PHÉP null vì hộ bị *Loại bỏ khỏi nhóm*), địa chỉ năm cột, `user_id`.
// `user_id` là id trần tới core.app_user — KHÔNG khoá ngoại xuyên schema (luật E5, ADR-0179 quyết định 1.1); chỉ mục duy nhất `ux_household_tenant_user_active` trên
// `(tenant_id, user_id) WHERE user_id IS NOT NULL AND is_deleted = false` là hàng rào cuối của "một tài khoản — một nông hộ" (NH-BR-07). Tên chỉ mục khớp
// UniqueViolations.HouseholdUserKey: đổi một nơi phải đổi nơi kia.
internal sealed class HouseholdConfiguration : OrganizationEntityConfiguration<Household>
{
    protected override string TableName => "household";

    protected override void ConfigureTable(TableBuilder<Household> table)
    {
        table.HasCheckConstraint("ck_household_phone", "phone IS NULL OR phone ~ '^0[0-9]{9}$'");
        table.HasCheckConstraint("ck_household_gender", "gender IS NULL OR " + UnitChecks.In("gender", Household.Genders.Codes));
    }

    protected override void ConfigureEntity(EntityTypeBuilder<Household> builder)
    {
        builder.Property(x => x.Phone).HasMaxLength(Household.PhoneMaxLength);
        builder.Property(x => x.Email).HasMaxLength(Household.EmailMaxLength);
        builder.Property(x => x.Gender).HasMaxLength(Household.GenderMaxLength);
        builder.Property(x => x.DateOfBirth);
        builder.Property(x => x.IdNumber).HasMaxLength(Household.IdNumberMaxLength);
        builder.Property(x => x.IdIssuePlace).HasMaxLength(Household.IdIssuePlaceMaxLength);
        builder.Property(x => x.IdIssueDate);
        builder.Property(x => x.ProductionGroupId);
        builder.Property(x => x.UserId);

        builder.MapAddress(x => x.Address);

        builder.HasOne<ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_household_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.UserId })
            .IsUnique()
            .HasFilter("user_id IS NOT NULL AND is_deleted = false")
            .HasDatabaseName(UniqueViolations.HouseholdUserKey);

        // Lọc nông hộ theo nhóm, đếm nông hộ của nhóm, đếm nơi dùng khi xoá nhóm.
        builder.HasIndex(x => new { x.TenantId, x.ProductionGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_household_tenant_production_group_active");
    }
}

// Bảng nong_nghiep.plot — spec/nong-nghiep/vuon-ao-chuong/business-rules.md §5. KHÔNG kế thừa OrganizationEntityConfiguration (mã do hệ thống cấp, không `code_key`).
// Duy nhất `(tenant_id, code)` trên bản chưa xoá — mã `<mã nông hộ>.nnn` đã duy nhất theo mã hộ, chỉ mục là hàng rào cho hai lượt cùng cấp một số. Có CHỦ THỂ NÔNG HỘ:
// chỉ mục `ix_plot_tenant_household_active` phục vụ bộ lọc `HouseholdScope` (ADR-0179 hệ quả — bảng có chủ thể nông hộ cần index trên household_id).
internal sealed class PlotConfiguration : IEntityTypeConfiguration<Plot>
{
    public void Configure(EntityTypeBuilder<Plot> builder)
    {
        builder.ToTable("plot", table =>
        {
            table.HasCheckConstraint("ck_plot_area", "area_ha > 0");
            table.HasCheckConstraint("ck_plot_production_area", "production_area_ha IS NULL OR (production_area_ha > 0 AND production_area_ha <= area_ha)");
            table.HasCheckConstraint("ck_plot_production_capacity", "production_capacity IS NULL OR production_capacity >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_plot");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();

        builder.Property(x => x.Code)
            .HasMaxLength(Plot.CodeMaxLength)
            .IsRequired()
            .UseCollation(CoreAndSkill.Core.Infrastructure.Persistence.CoreSchema.QualifiedViVnCollation);

        builder.Property(x => x.Name)
            .HasMaxLength(Plot.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreAndSkill.Core.Infrastructure.Persistence.CoreSchema.QualifiedViVnCollation);

        builder.MapAddress(x => x.Address);

        builder.Property(x => x.AreaHa).HasPrecision(12, 4).IsRequired();
        builder.Property(x => x.ProductionAreaHa).HasPrecision(12, 4);
        builder.Property(x => x.ProductionCapacity).HasPrecision(8, 2);
        builder.Property(x => x.LandTenure).HasMaxLength(Plot.LandTenureMaxLength);
        builder.Property(x => x.LeaseExpiresOn);
        builder.Property(x => x.IsActive).IsRequired();

        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_plot_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.Code })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_plot_tenant_code_active");

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_plot_tenant_household_active");
    }
}

// Bảng nong_nghiep.management_board_member — spec/nong-nghiep/ban-quan-ly/business-rules.md §5. Duy nhất `(tenant_id, production_group_id, household_id)` trên bản chưa
// xoá (BQL-BR-02). Có CHỦ THỂ NÔNG HỘ: `ix_management_board_member_tenant_household_active` phục vụ bộ lọc `HouseholdScope`. Hai khoá ngoài thật, không xoá lan.
internal sealed class ManagementBoardMemberConfiguration : IEntityTypeConfiguration<ManagementBoardMember>
{
    public void Configure(EntityTypeBuilder<ManagementBoardMember> builder)
    {
        builder.ToTable("management_board_member");
        builder.HasKey(x => x.Id).HasName("pk_management_board_member");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ProductionGroupId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.RoleType).HasMaxLength(ManagementBoardMember.RoleMaxLength).IsRequired();
        builder.Property(x => x.RoleName).HasMaxLength(ManagementBoardMember.RoleMaxLength).IsRequired();

        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_management_board_member_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_management_board_member_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.ProductionGroupId, x.HouseholdId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName(UniqueViolations.BoardMemberKey);

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_management_board_member_tenant_household_active");
    }
}
