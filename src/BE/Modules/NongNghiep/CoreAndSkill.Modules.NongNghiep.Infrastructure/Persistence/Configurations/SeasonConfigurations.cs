using System.Text.Json;
using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Domain.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.CropVarieties;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseRegulations;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionProcesses;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.Species;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.season — spec/nong-nghiep/mua-vu/business-rules.md §6; card docs/contracts/du-an/seasons.md §0. Tên (collation core.vi_vn) + `name_key` (dạng gập) với index duy nhất
// `(tenant_id, production_group_id, name_key) WHERE is_deleted = false` (P2-Q31: không trùng tên TRONG NHÓM, không phân biệt hoa thường và dấu). Khoá ngoài thật cùng schema, không xoá lan: nhóm, loài,
// giống, sản phẩm chính, quy trình, quy định xử lý. `process_version_no` là bản ĐÃ GHIM (không khoá ngoại tới phiên bản: cặp (process_id, version_no) duy nhất ở bảng phiên bản, nhưng phiên bản xoá mềm cùng quy trình).
// CHECK: trạng thái, lĩnh vực, tiêu chuẩn (22 mã), loại thời vụ, quan hệ giữa năm ô ngày (MV-BR-09), nhất quán cột ngày chuyển trạng thái và lý do huỷ. `xmin` là token đồng thời (luật E15).
// Có CHỦ THỂ NHÓM (IProductionGroupOwned): `ix_season_tenant_production_group_active` phục vụ bộ lọc `HouseholdScope` (ADR-0179 hệ quả).
internal sealed class SeasonConfiguration : IEntityTypeConfiguration<Season>
{
    public void Configure(EntityTypeBuilder<Season> builder)
    {
        builder.ToTable("season", t =>
        {
            t.HasCheckConstraint("ck_season_status", UnitChecks.In("status", SeasonStatus.All));
            t.HasCheckConstraint("ck_season_field", UnitChecks.In("field", [CatalogUnits.FieldCrop]));
            t.HasCheckConstraint("ck_season_standard", UnitChecks.In("standard", ProductionStandards.Choices.Codes));
            t.HasCheckConstraint("ck_season_season_type", "season_type IS NULL OR " + UnitChecks.In("season_type", SeasonTypes.Choices.Codes));
            t.HasCheckConstraint("ck_season_process_version_no", "process_version_no >= 1");
            t.HasCheckConstraint("ck_season_dates", "expected_end_date >= start_date");
            t.HasCheckConstraint("ck_season_harvest", "harvest_from <= harvest_to AND harvest_from >= start_date AND harvest_to <= expected_end_date");
            t.HasCheckConstraint("ck_season_last_launch_date", "last_launch_date >= start_date AND last_launch_date <= expected_end_date");
            t.HasCheckConstraint("ck_season_cancel_reason", "(status = 'CANCELLED') = (cancel_reason IS NOT NULL)");
            t.HasCheckConstraint("ck_season_transition_dates", "(status = 'CREATED') = (launched_at IS NULL AND completed_at IS NULL AND cancelled_at IS NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_season");

        // tenant_id là id trần, KHÔNG foreign key tới core.tenant (khác schema — luật E5).
        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ProductionGroupId).IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(Season.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        // name_key không mang collation: dạng gập bất biến, chỉ phục vụ index duy nhất.
        builder.Property(x => x.NameKey).HasMaxLength(Season.NameMaxLength).IsRequired();

        builder.Property(x => x.Field).HasMaxLength(CatalogUnits.FieldMaxLength).IsRequired();
        builder.Property(x => x.CropSpeciesId).IsRequired();
        builder.Property(x => x.CropVarietyId);
        builder.Property(x => x.ProvinceCode).HasMaxLength(Domain.Addresses.AdministrativeAddress.CodeMaxLength);
        builder.Property(x => x.SeasonType).HasMaxLength(SeasonTypes.MaxLength);
        builder.Property(x => x.MainProductId);
        builder.Property(x => x.ProcessId).IsRequired();
        builder.Property(x => x.ProcessVersionNo).IsRequired();
        builder.Property(x => x.Standard).HasMaxLength(ProductionStandards.MaxLength).IsRequired();
        builder.Property(x => x.DiseaseRegulationId);
        builder.Property(x => x.StartDate).IsRequired();
        builder.Property(x => x.ExpectedEndDate).IsRequired();
        builder.Property(x => x.HarvestFrom).IsRequired();
        builder.Property(x => x.HarvestTo).IsRequired();
        builder.Property(x => x.LastLaunchDate).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(Season.NoteMaxLength);
        builder.Property(x => x.Status).HasMaxLength(SeasonStatus.MaxLength).IsRequired();
        builder.Property(x => x.LaunchedAt);
        builder.Property(x => x.CompletedAt);
        builder.Property(x => x.CancelledAt);
        builder.Property(x => x.CancelReason).HasMaxLength(Season.CancelReasonMaxLength);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_season_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<CropSpecies>()
            .WithMany()
            .HasForeignKey(x => x.CropSpeciesId)
            .HasConstraintName("fk_season_crop_species_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<CropVariety>()
            .WithMany()
            .HasForeignKey(x => x.CropVarietyId)
            .HasConstraintName("fk_season_crop_variety_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<AgriProduct>()
            .WithMany()
            .HasForeignKey(x => x.MainProductId)
            .HasConstraintName("fk_season_main_product_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ProductionProcess>()
            .WithMany()
            .HasForeignKey(x => x.ProcessId)
            .HasConstraintName("fk_season_process_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<DiseaseRegulation>()
            .WithMany()
            .HasForeignKey(x => x.DiseaseRegulationId)
            .HasConstraintName("fk_season_disease_regulation_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.ProductionGroupId, x.NameKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_season_tenant_production_group_name_key_active");

        // Bộ lọc HouseholdScope theo nhóm, lọc theo nhóm ở danh sách; đếm nơi dùng khi xoá quy trình, quy định; lọc theo trạng thái và khoảng ngày. Gồm tenant_id (S11-6) và mệnh đề xoá mềm (S11-3).
        builder.HasIndex(x => new { x.TenantId, x.ProductionGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_season_tenant_production_group_active");
        builder.HasIndex(x => new { x.TenantId, x.ProcessId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_season_tenant_process_active");
        builder.HasIndex(x => new { x.TenantId, x.DiseaseRegulationId })
            .HasFilter("disease_regulation_id IS NOT NULL AND is_deleted = false")
            .HasDatabaseName("ix_season_tenant_disease_regulation_active");
        builder.HasIndex(x => new { x.TenantId, x.Status, x.StartDate })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_season_tenant_status_start_date_active");
    }
}

// Bảng nong_nghiep.season_plot — vườn của mùa vụ (spec mua-vu §6 "Mùa vụ – vườn"). Duy nhất `(tenant_id, season_id, plot_id)` trên bản chưa xoá. Có CHỦ THỂ NÔNG HỘ: `ix_season_plot_tenant_household_active`
// phục vụ bộ lọc `HouseholdScope`; `ix_season_plot_tenant_plot_active` phục vụ "vườn đang bị mùa vụ nào giữ" (MV-BR-07). Ba khoá ngoài thật, không xoá lan.
internal sealed class SeasonPlotConfiguration : IEntityTypeConfiguration<SeasonPlot>
{
    public void Configure(EntityTypeBuilder<SeasonPlot> builder)
    {
        builder.ToTable("season_plot");
        builder.HasKey(x => x.Id).HasName("pk_season_plot");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.SeasonId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.PlotId).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Season>()
            .WithMany()
            .HasForeignKey(x => x.SeasonId)
            .HasConstraintName("fk_season_plot_season_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_season_plot_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Plot>()
            .WithMany()
            .HasForeignKey(x => x.PlotId)
            .HasConstraintName("fk_season_plot_plot_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.SeasonId, x.PlotId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_season_plot_tenant_season_plot_active");

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_season_plot_tenant_household_active");

        builder.HasIndex(x => new { x.TenantId, x.PlotId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_season_plot_tenant_plot_active");
    }
}

// Bảng nong_nghiep.season_task — CÔNG VIỆC (spec cong-viec §6; card docs/contracts/du-an/tasks.md §0). Khởi chạy sinh công việc theo quy trình (P2-Q11); lượt Công việc thêm công việc phát sinh, báo hoàn thành, duyệt, làm lại.
// Duy nhất `(tenant_id, season_id, plot_id, template_item_id)` khi có công việc mẫu — hàng rào cuối của "không sinh hai lần" (MV-AC-03.6). CHECK: trạng thái (5 giá trị), nguồn, nguồn khớp công việc mẫu và lý do phát sinh,
// quan hệ hai ngày dự kiến, báo hoàn thành nhất quán (đã có ngày thực hiện khi không còn Chưa thực hiện/Chờ duyệt phát sinh), lý do làm lại chỉ khi Yêu cầu làm lại. `materials` jsonb của việc phát sinh (dòng con không có đời sống riêng).
// `ix_season_task_tenant_season_required_open` là chỉ mục từng phần cho phép đếm việc BẮT BUỘC chưa xong khi Hoàn thành mùa vụ. Có CHỦ THỂ NÔNG HỘ: `ix_season_task_tenant_household_active` phục vụ bộ lọc `HouseholdScope`.
// `xmin` là token đồng thời (luật E15): hai người cùng duyệt một việc thì người sau nhận xung đột.
internal sealed class SeasonTaskConfiguration : IEntityTypeConfiguration<SeasonTask>
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public void Configure(EntityTypeBuilder<SeasonTask> builder)
    {
        builder.ToTable("season_task", t =>
        {
            t.HasCheckConstraint("ck_season_task_status", UnitChecks.In("status", SeasonTaskStatus.All));
            t.HasCheckConstraint("ck_season_task_dates", "planned_end_date >= planned_start_date");
            t.HasCheckConstraint("ck_season_task_source", UnitChecks.In("source", TaskSource.All));
            t.HasCheckConstraint("ck_season_task_source_shape", "(source = 'PROCESS') = (reason IS NULL) AND (source = 'EXTRA' OR template_item_id IS NOT NULL)");
            t.HasCheckConstraint("ck_season_task_reason", "reason IS NULL OR " + UnitChecks.In("reason", ExtraTaskReasons.Choices.Codes));
            t.HasCheckConstraint("ck_season_task_rework_reason", "(status = 'REWORK') = (rework_reason IS NOT NULL)");
            t.HasCheckConstraint("ck_season_task_labor_norm", "labor_norm IS NULL OR labor_norm >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_season_task");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.SeasonId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.PlotId).IsRequired();
        builder.Property(x => x.TemplateItemId);
        // Mặc định `PROCESS` ở database: hàng do Khởi chạy sinh (script 0009) có sẵn trước khi có cột; mã luôn đặt tường minh.
        builder.Property(x => x.Source).HasMaxLength(TaskSource.MaxLength).IsRequired().HasDefaultValue(TaskSource.Process);
        builder.Property(x => x.Reason).HasMaxLength(ExtraTaskReasons.MaxLength);
        builder.Property(x => x.Name).HasMaxLength(SeasonTask.NameMaxLength).IsRequired();
        builder.Property(x => x.Instruction).HasMaxLength(SeasonTask.InstructionMaxLength);
        builder.Property(x => x.IsRequired).IsRequired();
        builder.Property(x => x.NeedsTechnicalCheck).IsRequired();
        builder.Property(x => x.NeedsApproval).IsRequired();
        builder.Property(x => x.PlannedStartDate).IsRequired();
        builder.Property(x => x.PlannedEndDate).IsRequired();
        builder.Property(x => x.Status).HasMaxLength(SeasonTaskStatus.MaxLength).IsRequired();
        builder.Property(x => x.LaborCostType).HasMaxLength(SeasonTask.LaborCostTypeMaxLength);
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

        builder.Property(x => x.ActualDate);
        builder.Property(x => x.ReportNote).HasMaxLength(SeasonTask.NoteMaxLength);
        builder.Property(x => x.ReportedByUserId);
        builder.Property(x => x.ReportedBy).HasMaxLength(100);
        builder.Property(x => x.ReportedAt);
        builder.Property(x => x.ApprovedBy).HasMaxLength(100);
        builder.Property(x => x.ApprovedAt);
        builder.Property(x => x.ReworkReason).HasMaxLength(SeasonTask.ReworkReasonMaxLength);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Season>()
            .WithMany()
            .HasForeignKey(x => x.SeasonId)
            .HasConstraintName("fk_season_task_season_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_season_task_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Plot>()
            .WithMany()
            .HasForeignKey(x => x.PlotId)
            .HasConstraintName("fk_season_task_plot_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ProductionProcessItem>()
            .WithMany()
            .HasForeignKey(x => x.TemplateItemId)
            .HasConstraintName("fk_season_task_template_item_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.SeasonId, x.PlotId, x.TemplateItemId })
            .IsUnique()
            .HasFilter("template_item_id IS NOT NULL AND is_deleted = false")
            .HasDatabaseName("ux_season_task_tenant_season_plot_template_active");

        builder.HasIndex(x => new { x.TenantId, x.SeasonId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_season_task_tenant_season_active");

        builder.HasIndex(x => new { x.TenantId, x.SeasonId })
            .HasFilter("is_required AND status <> 'COMPLETED' AND is_deleted = false")
            .HasDatabaseName("ix_season_task_tenant_season_required_open");

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_season_task_tenant_household_active");

        // Danh sách theo nguồn và trạng thái, sắp theo ngày kết thúc dự kiến (màn Công việc: tab nguồn, tab trạng thái).
        builder.HasIndex(x => new { x.TenantId, x.Source, x.Status, x.PlannedEndDate })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_season_task_tenant_source_status_end_active");
    }
}

// Bảng nong_nghiep.production_plan — spec ke-hoach-san-xuat §6. Một dòng cho mỗi mùa vụ đã khởi chạy: duy nhất `(tenant_id, season_id)` trên bản chưa xoá. Có CHỦ THỂ NHÓM (`production_group_id` sao từ mùa vụ lúc tạo).
internal sealed class ProductionPlanConfiguration : IEntityTypeConfiguration<ProductionPlan>
{
    public void Configure(EntityTypeBuilder<ProductionPlan> builder)
    {
        builder.ToTable("production_plan");
        builder.HasKey(x => x.Id).HasName("pk_production_plan");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.SeasonId).IsRequired();
        builder.Property(x => x.ProductionGroupId).IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(ProductionPlan.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Season>()
            .WithMany()
            .HasForeignKey(x => x.SeasonId)
            .HasConstraintName("fk_production_plan_season_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_production_plan_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.SeasonId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_production_plan_tenant_season_active");

        builder.HasIndex(x => new { x.TenantId, x.ProductionGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_production_plan_tenant_production_group_active");
    }
}

// Bảng nong_nghiep.cost_plan — spec ke-hoach-chi-phi §6. Một dòng cho mỗi mùa vụ đã khởi chạy; số tiền là đồng, số nguyên (numeric(18,0)), không âm, tổng = nhân công + vật tư; dự toán CHỐT lúc Khởi chạy.
// `missing_materials` là mảng jsonb các vật tư thiếu đơn giá lúc chốt. Có CHỦ THỂ NHÓM.
internal sealed class CostPlanConfiguration : IEntityTypeConfiguration<CostPlan>
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public void Configure(EntityTypeBuilder<CostPlan> builder)
    {
        builder.ToTable("cost_plan", t =>
        {
            t.HasCheckConstraint("ck_cost_plan_amounts", "labor_estimate >= 0 AND material_estimate >= 0 AND total_estimate = labor_estimate + material_estimate");
            t.HasCheckConstraint("ck_cost_plan_missing_counts", "missing_price_item_count >= 0 AND missing_labor_rate_count >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_cost_plan");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.SeasonId).IsRequired();
        builder.Property(x => x.ProductionGroupId).IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(ProductionPlan.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        builder.Property(x => x.TotalEstimate).HasPrecision(18, 0).IsRequired();
        builder.Property(x => x.LaborEstimate).HasPrecision(18, 0).IsRequired();
        builder.Property(x => x.MaterialEstimate).HasPrecision(18, 0).IsRequired();
        builder.Property(x => x.MissingPriceItemCount).IsRequired();
        builder.Property(x => x.MissingLaborRateCount).IsRequired();

        builder.Property(x => x.MissingMaterials)
            .HasColumnType("jsonb")
            .HasDefaultValueSql("'[]'::jsonb")
            .HasConversion(
                list => JsonSerializer.Serialize(list, Json),
                text => JsonSerializer.Deserialize<List<MissingPriceMaterial>>(text, Json) ?? new List<MissingPriceMaterial>(),
                new ValueComparer<List<MissingPriceMaterial>>(
                    (a, b) => ReferenceEquals(a, b) || (a != null && b != null && a.SequenceEqual(b)),
                    list => list.Aggregate(0, (hash, m) => HashCode.Combine(hash, m)),
                    list => list.ToList()))
            .IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Season>()
            .WithMany()
            .HasForeignKey(x => x.SeasonId)
            .HasConstraintName("fk_cost_plan_season_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_cost_plan_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.SeasonId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_cost_plan_tenant_season_active");

        builder.HasIndex(x => new { x.TenantId, x.ProductionGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_cost_plan_tenant_production_group_active");
    }
}

// Bảng nong_nghiep.cost_plan_line — dòng dự toán (công việc mẫu × vườn × loại). Số tiền đã tính lúc chốt, lưu nguyên. Không chủ thể nông hộ/nhóm riêng: đọc qua kế hoạch chi phí.
internal sealed class CostPlanLineConfiguration : IEntityTypeConfiguration<CostPlanLine>
{
    public void Configure(EntityTypeBuilder<CostPlanLine> builder)
    {
        builder.ToTable("cost_plan_line", t =>
        {
            t.HasCheckConstraint("ck_cost_plan_line_kind", UnitChecks.In("kind", CostKind.All));
            t.HasCheckConstraint("ck_cost_plan_line_amount", "amount >= 0 AND missing_price_count >= 0 AND (quantity IS NULL OR quantity >= 0)");
        });
        builder.HasKey(x => x.Id).HasName("pk_cost_plan_line");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.CostPlanId).IsRequired();
        builder.Property(x => x.TemplateItemId).IsRequired();
        builder.Property(x => x.TaskName).HasMaxLength(ProductionProcessItem.NameMaxLength).IsRequired();
        builder.Property(x => x.PlotId).IsRequired();
        builder.Property(x => x.Kind).HasMaxLength(CostKind.MaxLength).IsRequired();
        builder.Property(x => x.Quantity).HasPrecision(24, 4);
        builder.Property(x => x.Amount).HasPrecision(18, 0).IsRequired();
        builder.Property(x => x.MissingPriceCount).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<CostPlan>()
            .WithMany()
            .HasForeignKey(x => x.CostPlanId)
            .HasConstraintName("fk_cost_plan_line_cost_plan_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Plot>()
            .WithMany()
            .HasForeignKey(x => x.PlotId)
            .HasConstraintName("fk_cost_plan_line_plot_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ProductionProcessItem>()
            .WithMany()
            .HasForeignKey(x => x.TemplateItemId)
            .HasConstraintName("fk_cost_plan_line_template_item_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.CostPlanId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_cost_plan_line_tenant_cost_plan_active");
    }
}
