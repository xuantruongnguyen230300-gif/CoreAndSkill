using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Domain.AgriProducts;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Procurement;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.YieldForecasts;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.procurement_plan — kế hoạch thu mua (spec ke-hoach-thu-mua §6; card docs/contracts/du-an/procurement-plans.md §0). Bốn khoá ngoài thật, không xoá lan: mùa vụ, nhóm sản xuất, kỳ dự báo căn cứ (tuỳ chọn), sản phẩm.
// CHECK: trạng thái (ba mã), ngày kết thúc ≥ ngày bắt đầu, số ngày trễ ≥ 0, `confirmed_at` khớp trạng thái (đã chốt ⇒ có lúc chốt). Có CHỦ THỂ NHÓM (`production_group_id` sao từ mùa vụ): `ix_procurement_plan_tenant_group_active`
// phục vụ bộ lọc `HouseholdScope`; `ix_procurement_plan_tenant_season_active` phục vụ lọc theo mùa vụ. `xmin` là token đồng thời (luật E15).
internal sealed class ProcurementPlanConfiguration : IEntityTypeConfiguration<ProcurementPlan>
{
    public void Configure(EntityTypeBuilder<ProcurementPlan> builder)
    {
        builder.ToTable("procurement_plan", t =>
        {
            t.HasCheckConstraint("ck_procurement_plan_status", UnitChecks.In("status", ProcurementPlanStatus.All));
            t.HasCheckConstraint("ck_procurement_plan_dates", "end_date >= start_date");
            t.HasCheckConstraint("ck_procurement_plan_delay_days", "delay_days IS NULL OR delay_days >= 0");
            t.HasCheckConstraint("ck_procurement_plan_confirmed", "(status = 'CREATED') = (confirmed_at IS NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_procurement_plan");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.SeasonId).IsRequired();
        builder.Property(x => x.ProductionGroupId).IsRequired();
        builder.Property(x => x.AgriProductId).IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(ProcurementPlan.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        builder.Property(x => x.StartDate).IsRequired();
        builder.Property(x => x.EndDate).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(ProcurementPlan.NoteMaxLength);
        builder.Property(x => x.Status).HasMaxLength(ProcurementPlanStatus.MaxLength).IsRequired();

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Season>()
            .WithMany()
            .HasForeignKey(x => x.SeasonId)
            .HasConstraintName("fk_procurement_plan_season_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_procurement_plan_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<YieldForecastPeriod>()
            .WithMany()
            .HasForeignKey(x => x.ForecastPeriodId)
            .HasConstraintName("fk_procurement_plan_forecast_period_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<AgriProduct>()
            .WithMany()
            .HasForeignKey(x => x.AgriProductId)
            .HasConstraintName("fk_procurement_plan_agri_product_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.ProductionGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_procurement_plan_tenant_group_active");

        builder.HasIndex(x => new { x.TenantId, x.SeasonId, x.StartDate })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_procurement_plan_tenant_season_active");
    }
}

// Bảng nong_nghiep.procurement_period — đợt thu mua. Cũng có CHỦ THỂ NHÓM (nông hộ của nhóm thấy đợt và đơn giá, KHTM-BR-08). `responsible_user_id` là id trần tới người dùng Core, KHÔNG khoá ngoài xuyên schema (luật E5).
// CHECK: ngày kết thúc ≥ bắt đầu, sản lượng ≥ 0, đơn giá ≥ 0 (số nguyên đồng — numeric(18,0)). Hai khoá ngoài thật: kế hoạch, nhóm.
internal sealed class ProcurementPeriodConfiguration : IEntityTypeConfiguration<ProcurementPeriod>
{
    public void Configure(EntityTypeBuilder<ProcurementPeriod> builder)
    {
        builder.ToTable("procurement_period", t =>
        {
            t.HasCheckConstraint("ck_procurement_period_dates", "end_date >= start_date");
            t.HasCheckConstraint("ck_procurement_period_forecast_quantity", "forecast_quantity IS NULL OR forecast_quantity >= 0");
            t.HasCheckConstraint("ck_procurement_period_planned_quantity", "planned_quantity IS NULL OR planned_quantity >= 0");
            t.HasCheckConstraint("ck_procurement_period_unit_price", "unit_price IS NULL OR unit_price >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_procurement_period");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ProcurementPlanId).IsRequired();
        builder.Property(x => x.ProductionGroupId).IsRequired();
        builder.Property(x => x.ResponsibleUserId).IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(ProcurementPeriod.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        builder.Property(x => x.StartDate).IsRequired();
        builder.Property(x => x.EndDate).IsRequired();
        builder.Property(x => x.ForecastQuantity).HasPrecision(18, 4);
        builder.Property(x => x.PlannedQuantity).HasPrecision(18, 4);
        builder.Property(x => x.UnitPrice).HasPrecision(18, 0);
        builder.Property(x => x.SortOrder).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ProcurementPlan>()
            .WithMany()
            .HasForeignKey(x => x.ProcurementPlanId)
            .HasConstraintName("fk_procurement_period_procurement_plan_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_procurement_period_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.ProcurementPlanId, x.SortOrder })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_procurement_period_tenant_plan_sort_active");

        builder.HasIndex(x => new { x.TenantId, x.ProductionGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_procurement_period_tenant_group_active");
    }
}

// Bảng nong_nghiep.purchase_order — phiếu thu mua (spec phieu-thu-mua §6; card docs/contracts/du-an/purchase-orders.md §0). Bảy khoá ngoài thật, không xoá lan: nhóm, mùa vụ, nông hộ, kế hoạch và đợt (tuỳ chọn, đi cặp), vườn (tuỳ chọn), sản phẩm.
// Mã tự sinh từ bộ đếm của module (`document_sequence`, ADR-0180 quyết định 4.6); duy nhất `(tenant_id, code)` trên bản chưa xoá. CHECK: trạng thái, hình thức (PLANNED ⇔ có kế hoạch; kế hoạch và đợt đi cặp), số lượng > 0,
// tiền ≥ 0 (numeric(18,0), số nguyên đồng), `0 ≤ debt_amount ≤ total_amount` (PTM-BR-04), tỉ lệ đạt 0–100, `completed_at` khớp trạng thái. Có CHỦ THỂ NÔNG HỘ: `ix_purchase_order_tenant_household_active` phục vụ bộ lọc
// `HouseholdScope`. `xmin` là token đồng thời.
internal sealed class PurchaseOrderConfiguration : IEntityTypeConfiguration<PurchaseOrder>
{
    public void Configure(EntityTypeBuilder<PurchaseOrder> builder)
    {
        builder.ToTable("purchase_order", t =>
        {
            t.HasCheckConstraint("ck_purchase_order_status", UnitChecks.In("status", PurchaseOrderStatus.All));
            t.HasCheckConstraint("ck_purchase_order_kind", UnitChecks.In("kind", PurchaseOrderKind.All));
            t.HasCheckConstraint("ck_purchase_order_kind_shape", "(kind = 'PLANNED') = (procurement_plan_id IS NOT NULL) AND (procurement_plan_id IS NULL) = (procurement_period_id IS NULL)");
            t.HasCheckConstraint("ck_purchase_order_harvest_round", "harvest_round >= 1");
            t.HasCheckConstraint("ck_purchase_order_quantity", "quantity > 0");
            t.HasCheckConstraint("ck_purchase_order_amounts", "unit_price >= 0 AND total_amount >= 0 AND debt_amount >= 0 AND debt_amount <= total_amount");
            t.HasCheckConstraint("ck_purchase_order_quality_rate", "quality_pass_rate IS NULL OR (quality_pass_rate >= 0 AND quality_pass_rate <= 100)");
            t.HasCheckConstraint("ck_purchase_order_completed", "(status = 'COMPLETED') = (completed_at IS NOT NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_purchase_order");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ProductionGroupId).IsRequired();
        builder.Property(x => x.SeasonId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.AgriProductId).IsRequired();

        builder.Property(x => x.Code).HasMaxLength(PurchaseOrder.CodeMaxLength).IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(PurchaseOrder.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        builder.Property(x => x.Kind).HasMaxLength(PurchaseOrderKind.MaxLength).IsRequired();
        builder.Property(x => x.HarvestRound).IsRequired();
        builder.Property(x => x.Unit).HasMaxLength(PurchaseOrder.UnitMaxLength);
        builder.Property(x => x.Quantity).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.UnitPrice).HasPrecision(18, 0).IsRequired();
        builder.Property(x => x.TotalAmount).HasPrecision(18, 0).IsRequired();
        builder.Property(x => x.DebtAmount).HasPrecision(18, 0).IsRequired();
        builder.Property(x => x.ExpiryDate).IsRequired();
        builder.Property(x => x.PurchaseDate).IsRequired();
        builder.Property(x => x.QualityPassRate).HasPrecision(5, 2);
        builder.Property(x => x.Note).HasMaxLength(PurchaseOrder.NoteMaxLength);
        builder.Property(x => x.Status).HasMaxLength(PurchaseOrderStatus.MaxLength).IsRequired();
        builder.Property(x => x.AttachmentFileIds).HasColumnType("uuid[]").IsRequired().HasDefaultValueSql("'{}'::uuid[]");

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_purchase_order_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Season>()
            .WithMany()
            .HasForeignKey(x => x.SeasonId)
            .HasConstraintName("fk_purchase_order_season_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_purchase_order_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ProcurementPlan>()
            .WithMany()
            .HasForeignKey(x => x.ProcurementPlanId)
            .HasConstraintName("fk_purchase_order_procurement_plan_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<ProcurementPeriod>()
            .WithMany()
            .HasForeignKey(x => x.ProcurementPeriodId)
            .HasConstraintName("fk_purchase_order_procurement_period_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Plot>()
            .WithMany()
            .HasForeignKey(x => x.PlotId)
            .HasConstraintName("fk_purchase_order_plot_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<AgriProduct>()
            .WithMany()
            .HasForeignKey(x => x.AgriProductId)
            .HasConstraintName("fk_purchase_order_agri_product_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.Code })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_purchase_order_tenant_code_active");

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_purchase_order_tenant_household_active");

        builder.HasIndex(x => new { x.TenantId, x.SeasonId, x.HarvestRound })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_purchase_order_tenant_season_round_active");

        builder.HasIndex(x => new { x.TenantId, x.ProcurementPlanId })
            .HasFilter("is_deleted = false AND procurement_plan_id IS NOT NULL")
            .HasDatabaseName("ix_purchase_order_tenant_plan_active");

        builder.HasIndex(x => new { x.TenantId, x.Kind, x.Status, x.PurchaseDate })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_purchase_order_tenant_kind_status_date_active");
    }
}

// Bảng nong_nghiep.purchase_order_sub_product — dòng sản phẩm phụ của phiếu thu mua (P4-Q15). Có CHỦ THỂ NÔNG HỘ (`household_id` sao từ phiếu) để bộ lọc HouseholdScope giữ đúng dòng của hộ. Ba khoá ngoài thật: phiếu, nông hộ, sản phẩm.
internal sealed class PurchaseOrderSubProductConfiguration : IEntityTypeConfiguration<PurchaseOrderSubProduct>
{
    public void Configure(EntityTypeBuilder<PurchaseOrderSubProduct> builder)
    {
        builder.ToTable("purchase_order_sub_product", t =>
        {
            t.HasCheckConstraint("ck_purchase_order_sub_product_quantity", "quantity > 0");
            t.HasCheckConstraint("ck_purchase_order_sub_product_amounts", "unit_price >= 0 AND amount >= 0");
        });
        builder.HasKey(x => x.Id).HasName("pk_purchase_order_sub_product");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.PurchaseOrderId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.AgriProductId).IsRequired();
        builder.Property(x => x.Quantity).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.UnitPrice).HasPrecision(18, 0).IsRequired();
        builder.Property(x => x.Amount).HasPrecision(18, 0).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<PurchaseOrder>()
            .WithMany()
            .HasForeignKey(x => x.PurchaseOrderId)
            .HasConstraintName("fk_purchase_order_sub_product_purchase_order_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_purchase_order_sub_product_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<AgriProduct>()
            .WithMany()
            .HasForeignKey(x => x.AgriProductId)
            .HasConstraintName("fk_purchase_order_sub_product_agri_product_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.PurchaseOrderId, x.SortOrder })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_purchase_order_sub_product_tenant_order_sort_active");

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_purchase_order_sub_product_tenant_household_active");
    }
}

// Bảng nong_nghiep.sale_request — phiếu yêu cầu bán hàng (spec yeu-cau-ban-hang §6; card docs/contracts/du-an/sale-requests.md §0). Năm khoá ngoài thật, không xoá lan: nhóm, mùa vụ, nông hộ, vườn, sản phẩm. Mã tự sinh từ bộ đếm
// của module (`document_sequence`, ADR-0180 quyết định 4.6); duy nhất `(tenant_id, code)` trên bản chưa xoá. `handled_by_user_id` là id trần tới người dùng Core (luật E5). CHECK: trạng thái (ba mã), số lượng > 0, đã xử lý ⇔ có lúc xử lý,
// từ chối ⇔ có lý do. Có CHỦ THỂ NÔNG HỘ: `ix_sale_request_tenant_household_active` phục vụ bộ lọc `HouseholdScope`. `xmin` là token đồng thời.
internal sealed class SaleRequestConfiguration : IEntityTypeConfiguration<SaleRequest>
{
    public void Configure(EntityTypeBuilder<SaleRequest> builder)
    {
        builder.ToTable("sale_request", t =>
        {
            t.HasCheckConstraint("ck_sale_request_status", UnitChecks.In("status", SaleRequestStatus.All));
            t.HasCheckConstraint("ck_sale_request_quantity", "quantity > 0");
            t.HasCheckConstraint("ck_sale_request_handled", "(status = 'PENDING') = (handled_at IS NULL)");
            t.HasCheckConstraint("ck_sale_request_reject_reason", "(status = 'REJECTED') = (reject_reason IS NOT NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_sale_request");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ProductionGroupId).IsRequired();
        builder.Property(x => x.SeasonId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.PlotId).IsRequired();
        builder.Property(x => x.AgriProductId).IsRequired();

        builder.Property(x => x.Code).HasMaxLength(SaleRequest.CodeMaxLength).IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(SaleRequest.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        builder.Property(x => x.Unit).HasMaxLength(SaleRequest.UnitMaxLength);
        builder.Property(x => x.Quantity).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(SaleRequest.NoteMaxLength);
        builder.Property(x => x.SubmittedDate).IsRequired();
        builder.Property(x => x.Status).HasMaxLength(SaleRequestStatus.MaxLength).IsRequired();
        builder.Property(x => x.HandledBy).HasMaxLength(100);
        builder.Property(x => x.RejectReason).HasMaxLength(SaleRequest.RejectReasonMaxLength);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_sale_request_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Season>()
            .WithMany()
            .HasForeignKey(x => x.SeasonId)
            .HasConstraintName("fk_sale_request_season_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_sale_request_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Plot>()
            .WithMany()
            .HasForeignKey(x => x.PlotId)
            .HasConstraintName("fk_sale_request_plot_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<AgriProduct>()
            .WithMany()
            .HasForeignKey(x => x.AgriProductId)
            .HasConstraintName("fk_sale_request_agri_product_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.Code })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_sale_request_tenant_code_active");

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_sale_request_tenant_household_active");

        builder.HasIndex(x => new { x.TenantId, x.Status, x.SubmittedDate })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_sale_request_tenant_status_date_active");

        builder.HasIndex(x => new { x.TenantId, x.SeasonId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_sale_request_tenant_season_active");
    }
}
