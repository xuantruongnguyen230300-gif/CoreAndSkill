using System.Text.Json;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.production_process — spec/nong-nghiep/quy-trinh-san-xuat/business-rules.md §6; card docs/contracts/du-an/production-processes.md §0–§1. Hàng giữ BẢN ĐANG SOẠN: tên (collation core.vi_vn)
// + `name_key` (dạng gập) với index duy nhất `(tenant_id, name_key) WHERE is_deleted = false` (P2-Q31, không phân biệt hoa thường và dấu), trạng thái, số phiên bản đã xuất bản, cờ có thay đổi
// chưa xuất bản, lĩnh vực, loài và giống (khoá ngoài thật cùng schema, không xoá lan), tiêu chuẩn (22 mã, CHECK), khu vực `province_codes text[]` (≥ 1 tỉnh), năng suất + đơn vị (cùng có hay cùng vắng),
// đơn vị cơ sở, số cấp 1–3, tổng số ngày (tính khi lưu), cờ duyệt công việc phát sinh, mô tả. `xmin` là token đồng thời (luật E15).
internal sealed class ProductionProcessConfiguration : IEntityTypeConfiguration<ProductionProcess>
{
    public void Configure(EntityTypeBuilder<ProductionProcess> builder)
    {
        builder.ToTable("production_process", t =>
        {
            t.HasCheckConstraint("ck_production_process_status", UnitChecks.In("status", ProcessStatus.All));
            t.HasCheckConstraint("ck_production_process_field", UnitChecks.In("field", [CatalogUnits.FieldCrop]));
            t.HasCheckConstraint("ck_production_process_standard", UnitChecks.In("standard", ProductionStandards.Choices.Codes));
            t.HasCheckConstraint("ck_production_process_structure_levels", "structure_levels BETWEEN 1 AND 3");
            t.HasCheckConstraint("ck_production_process_published_version_no", "published_version_no >= 0");
            t.HasCheckConstraint("ck_production_process_total_days", "total_days >= 0");
            t.HasCheckConstraint("ck_production_process_province_codes", "cardinality(province_codes) >= 1");
            t.HasCheckConstraint("ck_production_process_expected_yield", "expected_yield IS NULL OR expected_yield >= 0");
            t.HasCheckConstraint("ck_production_process_yield_unit", "(expected_yield IS NULL) = (yield_unit IS NULL)");
            t.HasCheckConstraint("ck_production_process_base_unit", UnitChecks.In("base_unit", CatalogUnits.BaseUnits));
        });
        builder.HasKey(x => x.Id).HasName("pk_production_process");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(ProductionProcess.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        // name_key không mang collation: dạng gập bất biến, chỉ phục vụ index duy nhất.
        builder.Property(x => x.NameKey).HasMaxLength(ProductionProcess.NameMaxLength).IsRequired();

        builder.Property(x => x.Status).HasMaxLength(ProcessStatus.MaxLength).IsRequired();
        builder.Property(x => x.PublishedVersionNo).IsRequired();
        builder.Property(x => x.HasUnpublishedChanges).IsRequired();
        builder.Property(x => x.Field).HasMaxLength(CatalogUnits.FieldMaxLength).IsRequired();
        builder.Property(x => x.CropSpeciesId).IsRequired();
        builder.Property(x => x.CropVarietyId);
        builder.Property(x => x.Standard).HasMaxLength(ProductionStandards.MaxLength).IsRequired();
        builder.Property(x => x.ProvinceCodes).HasColumnType("text[]").IsRequired();
        builder.Property(x => x.ExpectedYield).HasPrecision(12, 2);
        builder.Property(x => x.YieldUnit).HasMaxLength(CatalogUnits.UnitMaxLength);
        builder.Property(x => x.BaseUnit).HasMaxLength(CatalogUnits.UnitMaxLength).IsRequired();
        builder.Property(x => x.StructureLevels).IsRequired();
        builder.Property(x => x.TotalDays).IsRequired();
        builder.Property(x => x.RequireTaskApproval).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(ProductionProcess.DescriptionMaxLength);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<CropSpecies>()
            .WithMany()
            .HasForeignKey(x => x.CropSpeciesId)
            .HasConstraintName("fk_production_process_crop_species_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<CropVariety>()
            .WithMany()
            .HasForeignKey(x => x.CropVarietyId)
            .HasConstraintName("fk_production_process_crop_variety_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Nút của cây là con của aggregate — khoá ngoài thật cùng schema, không xoá lan: xoá quy trình là xoá mềm cả hai phía.
        builder.HasMany(x => x.Items)
            .WithOne()
            .HasForeignKey(x => x.ProcessId)
            .HasConstraintName("fk_production_process_item_process_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Items).UsePropertyAccessMode(PropertyAccessMode.Field);

        builder.HasIndex(x => new { x.TenantId, x.NameKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_production_process_tenant_name_key_active");

        // Lọc theo loài / trạng thái ở danh sách, đếm nơi dùng khi xoá loài, giống. Gồm tenant_id (S11-6) và mệnh đề xoá mềm (S11-3).
        builder.HasIndex(x => new { x.TenantId, x.CropSpeciesId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_production_process_tenant_crop_species_active");
        builder.HasIndex(x => new { x.TenantId, x.CropVarietyId })
            .HasFilter("crop_variety_id IS NOT NULL AND is_deleted = false")
            .HasDatabaseName("ix_production_process_tenant_crop_variety_active");
        builder.HasIndex(x => new { x.TenantId, x.Status })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_production_process_tenant_status_active");
    }
}

// Bảng nong_nghiep.production_process_version — một dòng cho mỗi lần xuất bản; không sửa sau khi tạo. Duy nhất `(process_id, version_no)` trong số dòng chưa xoá.
internal sealed class ProductionProcessVersionConfiguration : IEntityTypeConfiguration<ProductionProcessVersion>
{
    public void Configure(EntityTypeBuilder<ProductionProcessVersion> builder)
    {
        builder.ToTable("production_process_version", t =>
        {
            t.HasCheckConstraint("ck_production_process_version_version_no", "version_no >= 1");
            t.HasCheckConstraint("ck_production_process_version_structure_levels", "structure_levels BETWEEN 1 AND 3");
            t.HasCheckConstraint("ck_production_process_version_province_codes", "cardinality(province_codes) >= 1");
        });
        builder.HasKey(x => x.Id).HasName("pk_production_process_version");
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ProcessId).IsRequired();
        builder.Property(x => x.VersionNo).IsRequired();
        builder.Property(x => x.Field).HasMaxLength(CatalogUnits.FieldMaxLength).IsRequired();
        builder.Property(x => x.CropSpeciesId).IsRequired();
        builder.Property(x => x.CropVarietyId);
        builder.Property(x => x.Standard).HasMaxLength(ProductionStandards.MaxLength).IsRequired();
        builder.Property(x => x.ProvinceCodes).HasColumnType("text[]").IsRequired();
        builder.Property(x => x.ExpectedYield).HasPrecision(12, 2);
        builder.Property(x => x.YieldUnit).HasMaxLength(CatalogUnits.UnitMaxLength);
        builder.Property(x => x.BaseUnit).HasMaxLength(CatalogUnits.UnitMaxLength).IsRequired();
        builder.Property(x => x.StructureLevels).IsRequired();
        builder.Property(x => x.TotalDays).IsRequired();
        builder.Property(x => x.RequireTaskApproval).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(ProductionProcess.DescriptionMaxLength);

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ProductionProcess>()
            .WithMany()
            .HasForeignKey(x => x.ProcessId)
            .HasConstraintName("fk_production_process_version_process_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.ProcessId, x.VersionNo })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_production_process_version_tenant_process_no_active");
    }
}

// Bảng nong_nghiep.production_process_item — cây PHẲNG (giai đoạn, công đoạn, công việc) của bản đang soạn (version_no = 0) và của mọi phiên bản (version_no ≥ 1). Cha–con bằng `parent_id` (khoá ngoài
// tự trỏ, không xoá lan). Vật tư của công việc là mảng jsonb `materials`. Không có chỉ mục duy nhất trên thứ tự: lượt Sửa ghi đè nút theo id và xoá mềm nút thừa trong cùng lần lưu, mà thứ tự thi hành
// câu lệnh của EF không bảo đảm xoá trước thêm sau.
internal sealed class ProductionProcessItemConfiguration : IEntityTypeConfiguration<ProductionProcessItem>
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public void Configure(EntityTypeBuilder<ProductionProcessItem> builder)
    {
        builder.ToTable("production_process_item", t =>
        {
            t.HasCheckConstraint("ck_production_process_item_kind", UnitChecks.In("kind", [ProcessItemKind.Stage, ProcessItemKind.Step, ProcessItemKind.Task]));
            t.HasCheckConstraint("ck_production_process_item_version_no", "version_no >= 0");
            t.HasCheckConstraint("ck_production_process_item_sort_order", "sort_order >= 1");
            t.HasCheckConstraint("ck_production_process_item_days", "(start_day IS NULL OR start_day >= 1) AND (end_day IS NULL OR end_day >= 1) AND (start_day IS NULL OR end_day IS NULL OR end_day >= start_day)");
            t.HasCheckConstraint("ck_production_process_item_labor_norm", "labor_norm IS NULL OR labor_norm >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_production_process_item");

        // Id do ứng dụng sinh (UUID v7). Không khai thì EF coi dòng con mới có khoá khác rỗng là dòng đã có và ghi UPDATE thay vì INSERT khi nó được thêm qua danh sách của ProductionProcess.
        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ProcessId).IsRequired();
        builder.Property(x => x.VersionNo).IsRequired();
        builder.Property(x => x.ParentId);
        builder.Property(x => x.Kind).HasMaxLength(ProcessItemKind.MaxLength).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(ProductionProcessItem.NameMaxLength).IsRequired();
        builder.Property(x => x.Instruction).HasMaxLength(ProductionProcessItem.InstructionMaxLength);
        builder.Property(x => x.IsRequired).IsRequired();
        builder.Property(x => x.NeedsTechnicalCheck).IsRequired();
        builder.Property(x => x.NeedsApproval).IsRequired();
        builder.Property(x => x.IsRecurring).IsRequired();
        builder.Property(x => x.StartDay);
        builder.Property(x => x.EndDay);
        builder.Property(x => x.LaborCostType).HasMaxLength(ProductionProcessItem.LaborCostTypeMaxLength);
        builder.Property(x => x.LaborNorm).HasPrecision(12, 2);

        builder.Property(x => x.Materials)
            .HasColumnType("jsonb")
            .HasDefaultValueSql("'[]'::jsonb")
            .HasConversion(
                list => JsonSerializer.Serialize(list, Json),
                text => JsonSerializer.Deserialize<List<ProcessMaterial>>(text, Json) ?? new List<ProcessMaterial>(),
                new ValueComparer<List<ProcessMaterial>>(
                    (a, b) => ReferenceEquals(a, b) || (a != null && b != null && a.SequenceEqual(b)),
                    list => list.Aggregate(0, (hash, m) => HashCode.Combine(hash, m)),
                    list => list.ToList()))
            .IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ProductionProcessItem>()
            .WithMany()
            .HasForeignKey(x => x.ParentId)
            .HasConstraintName("fk_production_process_item_parent_id")
            .OnDelete(DeleteBehavior.Restrict);

        // Đọc cây của một bản theo thứ tự. Gồm tenant_id và mệnh đề xoá mềm.
        builder.HasIndex(x => new { x.TenantId, x.ProcessId, x.VersionNo })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_production_process_item_tenant_process_version_active");
        builder.HasIndex(x => new { x.TenantId, x.ParentId })
            .HasFilter("parent_id IS NOT NULL AND is_deleted = false")
            .HasDatabaseName("ix_production_process_item_tenant_parent_active");
    }
}
