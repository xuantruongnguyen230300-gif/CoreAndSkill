using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Domain.DiseaseDiaries;
using CoreAndSkill.Modules.NongNghiep.Domain.Diseases;
using CoreAndSkill.Modules.NongNghiep.Domain.Households;
using CoreAndSkill.Modules.NongNghiep.Domain.Seasons;
using CoreAndSkill.Modules.NongNghiep.Domain.YieldForecasts;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng nong_nghiep.disease_diary — nhật ký dịch bệnh, dịch hại (spec nhat-ky-dich-benh §6; card docs/contracts/du-an/disease-diaries.md §0). Bốn khoá ngoài thật, không xoá lan: mùa vụ, nông hộ, vườn, dịch bệnh. CHECK: trạng thái yêu cầu
// cấp phát (bốn mã), nhất quán người/lúc yêu cầu với trạng thái. Có CHỦ THỂ NÔNG HỘ: `ix_disease_diary_tenant_household_active` phục vụ bộ lọc `HouseholdScope`; `ix_disease_diary_tenant_season_active` phục vụ lọc theo mùa vụ;
// `ix_disease_diary_tenant_recorded_date_active` phục vụ sắp theo ngày ghi nhận (mặc định giảm dần). Không `xmin`: nhật ký không sửa, trạng thái yêu cầu đi một chiều qua máy trạng thái.
internal sealed class DiseaseDiaryConfiguration : IEntityTypeConfiguration<DiseaseDiary>
{
    public void Configure(EntityTypeBuilder<DiseaseDiary> builder)
    {
        builder.ToTable("disease_diary", t =>
        {
            t.HasCheckConstraint("ck_disease_diary_requisition_status", UnitChecks.In("requisition_status", RequisitionStatuses.All));
            t.HasCheckConstraint("ck_disease_diary_requisition_shape", "(requisition_status = 'NONE') = (requisition_requested_at IS NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_disease_diary");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.SeasonId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.PlotId).IsRequired();
        builder.Property(x => x.DiseaseId).IsRequired();
        builder.Property(x => x.RecordedDate).IsRequired();
        builder.Property(x => x.Description).HasMaxLength(DiseaseDiary.DescriptionMaxLength);
        builder.Property(x => x.RequisitionStatus).HasMaxLength(RequisitionStatuses.MaxLength).IsRequired();
        builder.Property(x => x.RequisitionRequestedBy).HasMaxLength(100);
        builder.Property(x => x.RequisitionRequestedAt);

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Season>()
            .WithMany()
            .HasForeignKey(x => x.SeasonId)
            .HasConstraintName("fk_disease_diary_season_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_disease_diary_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Plot>()
            .WithMany()
            .HasForeignKey(x => x.PlotId)
            .HasConstraintName("fk_disease_diary_plot_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Disease>()
            .WithMany()
            .HasForeignKey(x => x.DiseaseId)
            .HasConstraintName("fk_disease_diary_disease_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_disease_diary_tenant_household_active");

        builder.HasIndex(x => new { x.TenantId, x.SeasonId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_disease_diary_tenant_season_active");

        builder.HasIndex(x => new { x.TenantId, x.RecordedDate })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_disease_diary_tenant_recorded_date_active");
    }
}

// Bảng nong_nghiep.yield_forecast_period — kỳ dự báo sản lượng (spec du-bao-san-luong §6; card docs/contracts/du-an/yield-forecasts.md §0). Tên tự sinh lưu sẵn (collation core.vi_vn cho sắp theo tên). Hai khoá ngoài thật: mùa vụ,
// nhóm sản xuất. CHECK: loại kỳ (bốn mã), ngày kết thúc ≥ ngày bắt đầu, `closed_at` khớp cờ đóng. Có CHỦ THỂ NHÓM (`production_group_id` sao từ mùa vụ): `ix_yield_forecast_period_tenant_group_active` phục vụ bộ lọc `HouseholdScope`;
// `ix_yield_forecast_period_tenant_season_active` phục vụ lọc theo mùa vụ và kiểm "kỳ không chồng nhau". `xmin` là token đồng thời (luật E15).
internal sealed class YieldForecastPeriodConfiguration : IEntityTypeConfiguration<YieldForecastPeriod>
{
    public void Configure(EntityTypeBuilder<YieldForecastPeriod> builder)
    {
        builder.ToTable("yield_forecast_period", t =>
        {
            t.HasCheckConstraint("ck_yield_forecast_period_type", UnitChecks.In("period_type", YieldPeriodTypes.Choices.Codes));
            t.HasCheckConstraint("ck_yield_forecast_period_dates", "end_date >= start_date");
            t.HasCheckConstraint("ck_yield_forecast_period_closed", "is_closed = (closed_at IS NOT NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_yield_forecast_period");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.SeasonId).IsRequired();
        builder.Property(x => x.ProductionGroupId).IsRequired();

        builder.Property(x => x.Name)
            .HasMaxLength(YieldForecastPeriod.NameMaxLength)
            .IsRequired()
            .UseCollation(CoreSchema.QualifiedViVnCollation);

        builder.Property(x => x.PeriodType).HasMaxLength(YieldPeriodTypes.MaxLength).IsRequired();
        builder.Property(x => x.StartDate).IsRequired();
        builder.Property(x => x.EndDate).IsRequired();
        builder.Property(x => x.IsClosed).IsRequired();
        builder.Property(x => x.ClosedAt);

        // Token đồng thời — xmin của PostgreSQL, kiểu uint (be-entity-domain.md §6.2, luật E15).
        builder.Property(x => x.Version).IsRowVersion();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Season>()
            .WithMany()
            .HasForeignKey(x => x.SeasonId)
            .HasConstraintName("fk_yield_forecast_period_season_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Domain.ProductionGroups.ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_yield_forecast_period_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.ProductionGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_yield_forecast_period_tenant_group_active");

        builder.HasIndex(x => new { x.TenantId, x.SeasonId, x.StartDate })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_yield_forecast_period_tenant_season_active");
    }
}

// Bảng nong_nghiep.yield_forecast_entry — số dự báo của một nông hộ cho một kỳ. Duy nhất `(tenant_id, period_id, household_id)` trên bản chưa xoá (một số cho mỗi hộ mỗi kỳ, ghi đè — DBSL-BR-05); số ≥ 0,
// numeric(18,4). Hai khoá ngoài thật. Có CHỦ THỂ NÔNG HỘ: `ix_yield_forecast_entry_tenant_household_active` phục vụ bộ lọc `HouseholdScope`.
internal sealed class YieldForecastEntryConfiguration : IEntityTypeConfiguration<YieldForecastEntry>
{
    public void Configure(EntityTypeBuilder<YieldForecastEntry> builder)
    {
        builder.ToTable("yield_forecast_entry", t => t.HasCheckConstraint("ck_yield_forecast_entry_quantity", "quantity >= 0"));
        builder.HasKey(x => x.Id).HasName("pk_yield_forecast_entry");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.PeriodId).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.Quantity).HasPrecision(18, 4).IsRequired();

        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<YieldForecastPeriod>()
            .WithMany()
            .HasForeignKey(x => x.PeriodId)
            .HasConstraintName("fk_yield_forecast_entry_period_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_yield_forecast_entry_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.PeriodId, x.HouseholdId })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_yield_forecast_entry_tenant_period_household_active");

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_yield_forecast_entry_tenant_household_active");
    }
}
