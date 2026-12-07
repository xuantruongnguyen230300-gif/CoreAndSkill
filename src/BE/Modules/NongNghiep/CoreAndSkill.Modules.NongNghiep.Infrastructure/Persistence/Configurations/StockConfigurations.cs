using CoreAndSkill.Core.Infrastructure.Persistence;
using CoreAndSkill.Modules.NongNghiep.Application.Common;
using CoreAndSkill.Modules.NongNghiep.Domain.ProductionGroups;
using CoreAndSkill.Modules.NongNghiep.Domain.Stock;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Configurations;

// Bảng lõi chứng từ kho (pha 3, ADR-0180 quyết định 2) — dùng chung vật tư lẫn nông sản qua cột `item_kind`. Mọi bảng: `tenant_id` id trần KHÔNG khoá ngoại tới core.tenant (luật E5), năm cột kiểm toán và xoá mềm
// (BaseEntity), id uuid v7 ứng dụng sinh. Chỉ mục duy nhất đều lọc `is_deleted = false` (S11-3, S11-6) TRỪ `ux_stock_document_tenant_kind_doc_no` — số chứng từ duy nhất mãi mãi, mang dấu nghiệm thu ở migration
// (COMMENT ON INDEX: EF không mô tả được comment của index). Mặt hàng trỏ bằng (loại, id) đa hình, không khoá ngoại (ADR-0180 quyết định 1.2).

// warehouse — kho; mã duy nhất theo (đơn vị, loại hàng) trong bản chưa xoá; kho cấp nhóm có khoá ngoại thật tới nhóm sản xuất. `ix_warehouse_tenant_group_active` phục vụ bộ lọc HouseholdScope (ProductionGroupId).
internal sealed class WarehouseConfiguration : IEntityTypeConfiguration<Warehouse>
{
    public void Configure(EntityTypeBuilder<Warehouse> builder)
    {
        builder.ToTable("warehouse", t =>
        {
            t.HasCheckConstraint("ck_warehouse_item_kind", UnitChecks.In("item_kind", StockItemKinds.All));
            t.HasCheckConstraint("ck_warehouse_type", UnitChecks.In("warehouse_type", WarehouseTypes.All));
            t.HasCheckConstraint("ck_warehouse_measures", "(area_m2 IS NULL OR area_m2 > 0) AND (capacity_tons IS NULL OR capacity_tons > 0)");
            t.HasCheckConstraint(
                "ck_warehouse_physical_fields",
                "warehouse_type <> 'PHYSICAL' OR (province_code IS NOT NULL AND ward_code IS NOT NULL AND responsible_user_id IS NOT NULL AND area_m2 IS NOT NULL AND capacity_tons IS NOT NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_warehouse");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ItemKind).HasMaxLength(StockItemKinds.MaxLength).IsRequired();
        builder.Property(x => x.Code).HasMaxLength(CatalogRules.CodeMaxLength).IsRequired().UseCollation(CoreSchema.QualifiedViVnCollation);
        builder.Property(x => x.CodeKey).HasMaxLength(CatalogRules.CodeMaxLength).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(CatalogRules.NameMaxLength).IsRequired().UseCollation(CoreSchema.QualifiedViVnCollation);
        builder.Property(x => x.WarehouseType).HasMaxLength(WarehouseTypes.MaxLength).IsRequired();
        builder.Property(x => x.ProductionGroupId);
        builder.Property(x => x.ProvinceCode).HasMaxLength(10);
        builder.Property(x => x.ProvinceName).HasMaxLength(100);
        builder.Property(x => x.WardCode).HasMaxLength(10);
        builder.Property(x => x.WardName).HasMaxLength(100);
        builder.Property(x => x.AddressDetail).HasMaxLength(200);
        builder.Property(x => x.ResponsibleUserId);
        builder.Property(x => x.AreaM2).HasPrecision(12, 2);
        builder.Property(x => x.CapacityTons).HasPrecision(12, 2);
        builder.Property(x => x.Description).HasMaxLength(Warehouse.DescriptionMaxLength);
        builder.Property(x => x.IsActive).IsRequired();
        builder.Property(x => x.Version).IsRowVersion();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ProductionGroup>()
            .WithMany()
            .HasForeignKey(x => x.ProductionGroupId)
            .HasConstraintName("fk_warehouse_production_group_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.ItemKind, x.CodeKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_warehouse_tenant_kind_code_active");

        builder.HasIndex(x => new { x.TenantId, x.ProductionGroupId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_warehouse_tenant_group_active");
    }
}

// warehouse_config — một dòng mỗi (đơn vị, loại hàng); chưa có dòng thì đọc mặc định KHO-BR-18.
internal sealed class WarehouseConfigConfiguration : IEntityTypeConfiguration<WarehouseConfig>
{
    public void Configure(EntityTypeBuilder<WarehouseConfig> builder)
    {
        builder.ToTable("warehouse_config", t =>
        {
            t.HasCheckConstraint("ck_warehouse_config_item_kind", UnitChecks.In("item_kind", StockItemKinds.All));
            t.HasCheckConstraint("ck_warehouse_config_company_type", UnitChecks.In("company_warehouse_type", WarehouseTypes.All));
            t.HasCheckConstraint("ck_warehouse_config_code_mode", UnitChecks.In("warehouse_code_mode", NumberingChoices.CodeModes));
            t.HasCheckConstraint("ck_warehouse_config_code_digits", "warehouse_code_digits BETWEEN 1 AND 10");
            t.HasCheckConstraint("ck_warehouse_config_code_max_length", "warehouse_code_max_length BETWEEN 5 AND 50");
            t.HasCheckConstraint("ck_warehouse_config_fiscal_start", "fiscal_year_start_month BETWEEN 1 AND 12 AND fiscal_year_start_day BETWEEN 1 AND 31");
            t.HasCheckConstraint("ck_warehouse_config_expiry_warning", "(track_expiry AND expiry_warning_days > 0) OR (NOT track_expiry AND expiry_warning_days IS NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_warehouse_config");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ItemKind).HasMaxLength(StockItemKinds.MaxLength).IsRequired();
        builder.Property(x => x.CompanyWarehouseType).HasMaxLength(WarehouseTypes.MaxLength).IsRequired();
        builder.Property(x => x.WarehouseCodeMode).HasMaxLength(10).IsRequired();
        builder.Property(x => x.WarehouseCodePrefix).HasMaxLength(NumberingChoices.PrefixMaxLength);
        builder.Property(x => x.WarehouseCodeSeparator).HasMaxLength(NumberingChoices.SeparatorMaxLength).IsRequired();
        builder.Property(x => x.WarehouseCodeDigits).IsRequired();
        builder.Property(x => x.WarehouseCodeMaxLength).IsRequired();
        builder.Property(x => x.FiscalYearStartMonth).IsRequired();
        builder.Property(x => x.FiscalYearStartDay).IsRequired();
        builder.Property(x => x.AllowNegativeStock).IsRequired();
        builder.Property(x => x.TrackByLot).IsRequired();
        builder.Property(x => x.AllowNegativeByLot).IsRequired();
        builder.Property(x => x.TrackExpiry).IsRequired();
        builder.Property(x => x.ExpiryWarningDays);
        builder.Property(x => x.TrackBySeason).IsRequired();
        builder.Property(x => x.AllowNegativeBySeason).IsRequired();
        builder.Property(x => x.TrackByGrade).IsRequired();
        builder.Property(x => x.UseGroupWarehouse).IsRequired();
        builder.Property(x => x.Version).IsRowVersion();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => new { x.TenantId, x.ItemKind })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_warehouse_config_tenant_kind_active");
    }
}

internal sealed class DocumentNumberingConfiguration : IEntityTypeConfiguration<DocumentNumbering>
{
    public void Configure(EntityTypeBuilder<DocumentNumbering> builder)
    {
        builder.ToTable("document_numbering", t =>
        {
            t.HasCheckConstraint("ck_document_numbering_item_kind", UnitChecks.In("item_kind", StockItemKinds.All));
            t.HasCheckConstraint("ck_document_numbering_doc_type", UnitChecks.In("doc_type", NumberingDocTypes.All));
            t.HasCheckConstraint("ck_document_numbering_digits", "digits BETWEEN 1 AND 10");
            t.HasCheckConstraint("ck_document_numbering_max_length", "max_length BETWEEN 5 AND 50");
            t.HasCheckConstraint(
                "ck_document_numbering_reset",
                "(reset_enabled AND reset_period IN ('MONTH', 'YEAR') AND year_format IN ('yyyy', 'yy') AND cycle_separator IS NOT NULL) "
                + "OR (NOT reset_enabled AND reset_period IS NULL AND year_format IS NULL AND cycle_separator IS NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_document_numbering");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ItemKind).HasMaxLength(StockItemKinds.MaxLength).IsRequired();
        builder.Property(x => x.DocType).HasMaxLength(NumberingDocTypes.MaxLength).IsRequired();
        builder.Property(x => x.DisplayName).HasMaxLength(DocumentNumbering.DisplayNameMaxLength);
        builder.Property(x => x.Prefix).HasMaxLength(NumberingChoices.PrefixMaxLength).IsRequired();
        builder.Property(x => x.Separator).HasMaxLength(NumberingChoices.SeparatorMaxLength).IsRequired();
        builder.Property(x => x.Digits).IsRequired();
        builder.Property(x => x.MaxLength).IsRequired();
        builder.Property(x => x.ResetEnabled).IsRequired();
        builder.Property(x => x.ResetPeriod).HasMaxLength(10);
        builder.Property(x => x.CycleSeparator).HasMaxLength(NumberingChoices.SeparatorMaxLength);
        builder.Property(x => x.YearFormat).HasMaxLength(4);
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => new { x.TenantId, x.ItemKind, x.DocType })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_document_numbering_tenant_kind_type_active");
    }
}

// document_sequence — bộ đếm; chỉ ghi bằng câu SQL thô (StockNumbering). Dòng không bao giờ xoá.
internal sealed class DocumentSequenceConfiguration : IEntityTypeConfiguration<DocumentSequence>
{
    public void Configure(EntityTypeBuilder<DocumentSequence> builder)
    {
        builder.ToTable("document_sequence", t => t.HasCheckConstraint("ck_document_sequence_last_value", "last_value >= 0"));
        builder.HasKey(x => x.Id).HasName("pk_document_sequence");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.SequenceKey).HasMaxLength(SequenceKeys.MaxLength).IsRequired();
        builder.Property(x => x.PeriodKey).HasMaxLength(SequenceKeys.PeriodMaxLength).IsRequired();
        builder.Property(x => x.LastValue).IsRequired();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => new { x.TenantId, x.SequenceKey, x.PeriodKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_document_sequence_tenant_key_period_active");
    }
}

// stock_document + dòng — chứng từ kho. `doc_no` duy nhất KHÔNG lọc is_deleted (ADR-0180 quyết định 4.4: không cấp lại số, kể cả nháp đã xoá). `xmin` là token đồng thời cho lượt sửa nháp (E15).
internal sealed class StockDocumentConfiguration : IEntityTypeConfiguration<StockDocument>
{
    public void Configure(EntityTypeBuilder<StockDocument> builder)
    {
        builder.ToTable("stock_document", t =>
        {
            t.HasCheckConstraint("ck_stock_document_item_kind", UnitChecks.In("item_kind", StockItemKinds.All));
            t.HasCheckConstraint("ck_stock_document_doc_type", UnitChecks.In("doc_type", StockDocTypes.All));
            t.HasCheckConstraint("ck_stock_document_business_type", UnitChecks.In("business_type", StockBusinessTypes.All));
            t.HasCheckConstraint("ck_stock_document_status", UnitChecks.In("status", StockDocStatuses.All));
            t.HasCheckConstraint("ck_stock_document_origin_type", "origin_type IS NULL OR " + UnitChecks.In("origin_type", StockOriginTypes.All));
            t.HasCheckConstraint("ck_stock_document_recipient_type", "recipient_type IS NULL OR " + UnitChecks.In("recipient_type", StockRecipientTypes.All));
            t.HasCheckConstraint("ck_stock_document_posted", "(status = 'POSTED') = (posted_at IS NOT NULL)");
            t.HasCheckConstraint("ck_stock_document_source_party", "source_party IS NULL OR " + UnitChecks.In("source_party", StockSourceParties.All));
        });
        builder.HasKey(x => x.Id).HasName("pk_stock_document");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ItemKind).HasMaxLength(StockItemKinds.MaxLength).IsRequired();
        builder.Property(x => x.DocType).HasMaxLength(StockDocTypes.MaxLength).IsRequired();
        builder.Property(x => x.BusinessType).HasMaxLength(StockBusinessTypes.MaxLength).IsRequired();
        builder.Property(x => x.Status).HasMaxLength(StockDocStatuses.MaxLength).IsRequired();
        builder.Property(x => x.DocNo).HasMaxLength(StockDocument.DocNoMaxLength).IsRequired();
        builder.Property(x => x.DocDate).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(StockDocument.NoteMaxLength);
        builder.Property(x => x.IsSystemGenerated).IsRequired();
        builder.Property(x => x.SourceDocumentId);
        builder.Property(x => x.OriginType).HasMaxLength(StockOriginTypes.MaxLength);
        builder.Property(x => x.OriginId);
        builder.Property(x => x.RecipientType).HasMaxLength(StockRecipientTypes.MaxLength);
        builder.Property(x => x.RecipientId);
        builder.Property(x => x.PostedAt);
        builder.Property(x => x.SourceParty).HasMaxLength(StockSourceParties.MaxLength);
        builder.Property(x => x.RejectReason).HasMaxLength(StockDocument.RejectReasonMaxLength);
        builder.Property(x => x.RejectedAt);
        builder.Property(x => x.RejectedBy).HasMaxLength(100);
        builder.Property(x => x.PostedBy).HasMaxLength(100);
        builder.Property(x => x.AttachmentFileIds).HasColumnType("uuid[]").IsRequired().HasDefaultValueSql("'{}'::uuid[]");
        builder.Property(x => x.Version).IsRowVersion();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<StockDocument>()
            .WithMany()
            .HasForeignKey(x => x.SourceDocumentId)
            .HasConstraintName("fk_stock_document_source_document_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(x => x.Lines)
            .WithOne()
            .HasForeignKey(x => x.StockDocumentId)
            .HasConstraintName("fk_stock_document_line_stock_document_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Lines).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.Ignore(x => x.ActiveLines); // thuộc tính đọc thuần, EF không được tự nhận là điều hướng thứ hai

        // Duy nhất KHÔNG lọc is_deleted — dấu nghiệm thu `nghiem-thu:unique-khong-loc-is-deleted` ghi bằng COMMENT ON INDEX ở migration.
        builder.HasIndex(x => new { x.TenantId, x.ItemKind, x.DocNo })
            .IsUnique()
            .HasDatabaseName("ux_stock_document_tenant_kind_doc_no");

        builder.HasIndex(x => new { x.TenantId, x.ItemKind, x.DocType, x.DocDate })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_stock_document_tenant_kind_type_date_active");

        builder.HasIndex(x => x.SourceDocumentId).HasDatabaseName("ix_stock_document_source_document_id");

        builder.HasIndex(x => new { x.TenantId, x.OriginType, x.OriginId })
            .HasFilter("is_deleted = false AND origin_id IS NOT NULL")
            .HasDatabaseName("ix_stock_document_tenant_origin_active");
    }
}

internal sealed class StockDocumentLineConfiguration : IEntityTypeConfiguration<StockDocumentLine>
{
    public void Configure(EntityTypeBuilder<StockDocumentLine> builder)
    {
        builder.ToTable("stock_document_line", t =>
        {
            t.HasCheckConstraint("ck_stock_document_line_item_type", UnitChecks.In("item_type", StockItemTypes.All));
            t.HasCheckConstraint("ck_stock_document_line_quantity", "quantity > 0 AND base_quantity > 0");
            t.HasCheckConstraint("ck_stock_document_line_sort_order", "sort_order >= 1");
        });
        builder.HasKey(x => x.Id).HasName("pk_stock_document_line");

        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.StockDocumentId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.WarehouseId);
        builder.Property(x => x.CounterWarehouseId);
        builder.Property(x => x.ItemType).HasMaxLength(StockItemTypes.MaxLength).IsRequired();
        builder.Property(x => x.ItemId).IsRequired();
        builder.Property(x => x.ItemCode).HasMaxLength(StockDocumentLine.ItemCodeMaxLength).IsRequired();
        builder.Property(x => x.ItemName).HasMaxLength(StockDocumentLine.ItemNameMaxLength).IsRequired();
        builder.Property(x => x.BaseUnit).HasMaxLength(StockDocumentLine.UnitMaxLength).IsRequired();
        builder.Property(x => x.Unit).HasMaxLength(StockDocumentLine.UnitMaxLength).IsRequired();
        builder.Property(x => x.Quantity).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.BaseQuantity).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.LotNo).HasMaxLength(StockDocumentLine.LotNoMaxLength);
        builder.Property(x => x.ExpiryDate);
        builder.Property(x => x.SeasonId);
        builder.Property(x => x.GradeId);
        builder.Property(x => x.Reason).HasMaxLength(StockDocumentLine.ReasonMaxLength);
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Warehouse>()
            .WithMany()
            .HasForeignKey(x => x.WarehouseId)
            .HasConstraintName("fk_stock_document_line_warehouse_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Warehouse>()
            .WithMany()
            .HasForeignKey(x => x.CounterWarehouseId)
            .HasConstraintName("fk_stock_document_line_counter_warehouse_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => x.StockDocumentId).HasDatabaseName("ix_stock_document_line_stock_document_id");

        builder.HasIndex(x => new { x.TenantId, x.WarehouseId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_stock_document_line_tenant_warehouse_active");

        builder.HasIndex(x => new { x.TenantId, x.ItemType, x.ItemId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_stock_document_line_tenant_item_active");
    }
}

// stock_balance — tồn hiện hành theo bộ chiều. Duy nhất (đơn vị, kho, loại, mặt hàng, lô, mùa vụ, phân loại) NULLS NOT DISTINCT — PostgreSQL 18, hàng rào cuối của "không hai dòng cho một bộ chiều".
internal sealed class StockBalanceConfiguration : IEntityTypeConfiguration<StockBalance>
{
    public void Configure(EntityTypeBuilder<StockBalance> builder)
    {
        builder.ToTable("stock_balance", t => t.HasCheckConstraint("ck_stock_balance_item_type", UnitChecks.In("item_type", StockItemTypes.All)));
        builder.HasKey(x => x.Id).HasName("pk_stock_balance");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.WarehouseId).IsRequired();
        builder.Property(x => x.ItemType).HasMaxLength(StockItemTypes.MaxLength).IsRequired();
        builder.Property(x => x.ItemId).IsRequired();
        builder.Property(x => x.LotNo).HasMaxLength(StockDocumentLine.LotNoMaxLength);
        builder.Property(x => x.SeasonId);
        builder.Property(x => x.GradeId);
        builder.Property(x => x.ExpiryDate);
        builder.Property(x => x.Quantity).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Warehouse>()
            .WithMany()
            .HasForeignKey(x => x.WarehouseId)
            .HasConstraintName("fk_stock_balance_warehouse_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.WarehouseId, x.ItemType, x.ItemId, x.LotNo, x.SeasonId, x.GradeId })
            .IsUnique()
            .AreNullsDistinct(false)
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_stock_balance_tenant_dimension_active");

        builder.HasIndex(x => new { x.TenantId, x.ItemType, x.ItemId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_stock_balance_tenant_item_active");
    }
}

// stock_ledger_entry — sổ biến động, CHỈ THÊM. Bất biến: mỗi bộ chiều, stock_balance.quantity bằng tổng quantity_delta (ca test e của ADR-0180).
internal sealed class StockLedgerEntryConfiguration : IEntityTypeConfiguration<StockLedgerEntry>
{
    public void Configure(EntityTypeBuilder<StockLedgerEntry> builder)
    {
        builder.ToTable("stock_ledger_entry", t => t.HasCheckConstraint("ck_stock_ledger_entry_item_type", UnitChecks.In("item_type", StockItemTypes.All)));
        builder.HasKey(x => x.Id).HasName("pk_stock_ledger_entry");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.StockDocumentId).IsRequired();
        builder.Property(x => x.StockDocumentLineId).IsRequired();
        builder.Property(x => x.WarehouseId).IsRequired();
        builder.Property(x => x.ItemType).HasMaxLength(StockItemTypes.MaxLength).IsRequired();
        builder.Property(x => x.ItemId).IsRequired();
        builder.Property(x => x.LotNo).HasMaxLength(StockDocumentLine.LotNoMaxLength);
        builder.Property(x => x.SeasonId);
        builder.Property(x => x.GradeId);
        builder.Property(x => x.QuantityDelta).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.BalanceAfter).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.PostedAt).IsRequired();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<StockDocument>()
            .WithMany()
            .HasForeignKey(x => x.StockDocumentId)
            .HasConstraintName("fk_stock_ledger_entry_stock_document_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<StockDocumentLine>()
            .WithMany()
            .HasForeignKey(x => x.StockDocumentLineId)
            .HasConstraintName("fk_stock_ledger_entry_stock_document_line_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Warehouse>()
            .WithMany()
            .HasForeignKey(x => x.WarehouseId)
            .HasConstraintName("fk_stock_ledger_entry_warehouse_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => x.StockDocumentId).HasDatabaseName("ix_stock_ledger_entry_stock_document_id");
        builder.HasIndex(x => x.StockDocumentLineId).HasDatabaseName("ix_stock_ledger_entry_stock_document_line_id");

        builder.HasIndex(x => new { x.TenantId, x.WarehouseId, x.ItemType, x.ItemId })
            .HasDatabaseName("ix_stock_ledger_entry_tenant_warehouse_item");
    }
}

internal sealed class FiscalYearCloseConfiguration : IEntityTypeConfiguration<FiscalYearClose>
{
    public void Configure(EntityTypeBuilder<FiscalYearClose> builder)
    {
        builder.ToTable("fiscal_year_close", t => t.HasCheckConstraint("ck_fiscal_year_close_item_kind", UnitChecks.In("item_kind", StockItemKinds.All)));
        builder.HasKey(x => x.Id).HasName("pk_fiscal_year_close");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ItemKind).HasMaxLength(StockItemKinds.MaxLength).IsRequired();
        builder.Property(x => x.WarehouseId).IsRequired();
        builder.Property(x => x.FiscalYear).IsRequired();
        builder.Property(x => x.ClosedAt).IsRequired();
        builder.Property(x => x.ClosedBy).HasMaxLength(100);
        builder.Property(x => x.OpeningBalanceId);
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Warehouse>()
            .WithMany()
            .HasForeignKey(x => x.WarehouseId)
            .HasConstraintName("fk_fiscal_year_close_warehouse_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.WarehouseId, x.FiscalYear })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_fiscal_year_close_tenant_warehouse_year_active");
    }
}

// stocktake + dòng — đợt kiểm kê. Một đợt IN_PROGRESS mỗi kho: chỉ mục duy nhất một phần.
internal sealed class StocktakeConfiguration : IEntityTypeConfiguration<Stocktake>
{
    public void Configure(EntityTypeBuilder<Stocktake> builder)
    {
        builder.ToTable("stocktake", t =>
        {
            t.HasCheckConstraint("ck_stocktake_item_kind", UnitChecks.In("item_kind", StockItemKinds.All));
            t.HasCheckConstraint("ck_stocktake_status", UnitChecks.In("status", StocktakeStatuses.All));
            t.HasCheckConstraint("ck_stocktake_balanced", "(status = 'BALANCED') = (balanced_at IS NOT NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_stocktake");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ItemKind).HasMaxLength(StockItemKinds.MaxLength).IsRequired();
        builder.Property(x => x.DocNo).HasMaxLength(StockDocument.DocNoMaxLength).IsRequired();
        builder.Property(x => x.Name).HasMaxLength(Stocktake.NameMaxLength).IsRequired();
        builder.Property(x => x.WarehouseId).IsRequired();
        builder.Property(x => x.StocktakeAt).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(Stocktake.NoteMaxLength);
        builder.Property(x => x.Status).HasMaxLength(StocktakeStatuses.MaxLength).IsRequired();
        builder.Property(x => x.BalancedAt);
        builder.Property(x => x.BalancedBy).HasMaxLength(100);
        builder.Property(x => x.AttachmentFileIds).HasColumnType("uuid[]").IsRequired().HasDefaultValueSql("'{}'::uuid[]");
        builder.Property(x => x.Version).IsRowVersion();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Warehouse>()
            .WithMany()
            .HasForeignKey(x => x.WarehouseId)
            .HasConstraintName("fk_stocktake_warehouse_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(x => x.Lines)
            .WithOne()
            .HasForeignKey(x => x.StocktakeId)
            .HasConstraintName("fk_stocktake_line_stocktake_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Lines).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.Ignore(x => x.ActiveLines); // thuộc tính đọc thuần, EF không được tự nhận là điều hướng thứ hai

        builder.HasIndex(x => new { x.TenantId, x.ItemKind, x.DocNo })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_stocktake_tenant_kind_doc_no_active");

        builder.HasIndex(x => new { x.TenantId, x.WarehouseId })
            .IsUnique()
            .HasFilter("status = 'IN_PROGRESS' AND is_deleted = false")
            .HasDatabaseName("ux_stocktake_tenant_warehouse_in_progress");

        builder.HasIndex(x => new { x.TenantId, x.StocktakeAt })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_stocktake_tenant_at_active");
    }
}

internal sealed class StocktakeLineConfiguration : IEntityTypeConfiguration<StocktakeLine>
{
    public void Configure(EntityTypeBuilder<StocktakeLine> builder)
    {
        builder.ToTable("stocktake_line", t =>
        {
            t.HasCheckConstraint("ck_stocktake_line_item_type", UnitChecks.In("item_type", StockItemTypes.All));
            t.HasCheckConstraint("ck_stocktake_line_actual", "actual_quantity >= 0");
            t.HasCheckConstraint("ck_stocktake_line_sort_order", "sort_order >= 1");
        });
        builder.HasKey(x => x.Id).HasName("pk_stocktake_line");

        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.StocktakeId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.ItemType).HasMaxLength(StockItemTypes.MaxLength).IsRequired();
        builder.Property(x => x.ItemId).IsRequired();
        builder.Property(x => x.ItemCode).HasMaxLength(StockDocumentLine.ItemCodeMaxLength).IsRequired();
        builder.Property(x => x.ItemName).HasMaxLength(StockDocumentLine.ItemNameMaxLength).IsRequired();
        builder.Property(x => x.BaseUnit).HasMaxLength(StockDocumentLine.UnitMaxLength).IsRequired();
        builder.Property(x => x.LotNo).HasMaxLength(StockDocumentLine.LotNoMaxLength);
        builder.Property(x => x.ExpiryDate);
        builder.Property(x => x.SeasonId);
        builder.Property(x => x.GradeId);
        builder.Property(x => x.BookQuantity).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.ActualQuantity).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.Reason).HasMaxLength(Stocktake.ReasonMaxLength);
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);
        builder.Ignore(x => x.Difference);

        builder.HasIndex(x => x.StocktakeId).HasDatabaseName("ix_stocktake_line_stocktake_id");
    }
}

// opening_balance + dòng — bản tồn đầu kỳ. Duy nhất (đơn vị, kho, năm) trong bản chưa xoá (ADR-0180 quyết định 2).
internal sealed class OpeningBalanceConfiguration : IEntityTypeConfiguration<OpeningBalance>
{
    public void Configure(EntityTypeBuilder<OpeningBalance> builder)
    {
        builder.ToTable("opening_balance", t =>
        {
            t.HasCheckConstraint("ck_opening_balance_item_kind", UnitChecks.In("item_kind", StockItemKinds.All));
            t.HasCheckConstraint("ck_opening_balance_origin", UnitChecks.In("origin", OpeningOrigins.All));
            t.HasCheckConstraint("ck_opening_balance_status", UnitChecks.In("status", OpeningStatuses.All));
            t.HasCheckConstraint("ck_opening_balance_year", "fiscal_year BETWEEN 2000 AND 2100");
            t.HasCheckConstraint("ck_opening_balance_closed", "(status = 'CLOSED') = (closed_at IS NOT NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_opening_balance");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ItemKind).HasMaxLength(StockItemKinds.MaxLength).IsRequired();
        builder.Property(x => x.DocNo).HasMaxLength(StockDocument.DocNoMaxLength).IsRequired();
        builder.Property(x => x.WarehouseId).IsRequired();
        builder.Property(x => x.FiscalYear).IsRequired();
        builder.Property(x => x.Origin).HasMaxLength(OpeningOrigins.MaxLength).IsRequired();
        builder.Property(x => x.Status).HasMaxLength(OpeningStatuses.MaxLength).IsRequired();
        builder.Property(x => x.DeclaredAt).IsRequired();
        builder.Property(x => x.ClosedAt);
        builder.Property(x => x.ClosedBy).HasMaxLength(100);
        builder.Property(x => x.Note).HasMaxLength(OpeningBalance.NoteMaxLength);
        builder.Property(x => x.StockDocumentId);
        builder.Property(x => x.AttachmentFileIds).HasColumnType("uuid[]").IsRequired().HasDefaultValueSql("'{}'::uuid[]");
        builder.Property(x => x.Version).IsRowVersion();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Warehouse>()
            .WithMany()
            .HasForeignKey(x => x.WarehouseId)
            .HasConstraintName("fk_opening_balance_warehouse_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<StockDocument>()
            .WithMany()
            .HasForeignKey(x => x.StockDocumentId)
            .HasConstraintName("fk_opening_balance_stock_document_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(x => x.Lines)
            .WithOne()
            .HasForeignKey(x => x.OpeningBalanceId)
            .HasConstraintName("fk_opening_balance_line_opening_balance_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Lines).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.Ignore(x => x.ActiveLines); // thuộc tính đọc thuần, EF không được tự nhận là điều hướng thứ hai

        builder.HasIndex(x => new { x.TenantId, x.WarehouseId, x.FiscalYear })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_opening_balance_tenant_warehouse_year_active");

        builder.HasIndex(x => new { x.TenantId, x.ItemKind, x.DocNo })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_opening_balance_tenant_kind_doc_no_active");

        builder.HasIndex(x => x.StockDocumentId).HasDatabaseName("ix_opening_balance_stock_document_id");
    }
}

internal sealed class OpeningBalanceLineConfiguration : IEntityTypeConfiguration<OpeningBalanceLine>
{
    public void Configure(EntityTypeBuilder<OpeningBalanceLine> builder)
    {
        builder.ToTable("opening_balance_line", t =>
        {
            t.HasCheckConstraint("ck_opening_balance_line_item_type", UnitChecks.In("item_type", StockItemTypes.All));
            t.HasCheckConstraint("ck_opening_balance_line_quantity", "quantity > 0");
            t.HasCheckConstraint("ck_opening_balance_line_sort_order", "sort_order >= 1");
        });
        builder.HasKey(x => x.Id).HasName("pk_opening_balance_line");

        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.OpeningBalanceId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.ItemType).HasMaxLength(StockItemTypes.MaxLength).IsRequired();
        builder.Property(x => x.ItemId).IsRequired();
        builder.Property(x => x.ItemCode).HasMaxLength(StockDocumentLine.ItemCodeMaxLength).IsRequired();
        builder.Property(x => x.ItemName).HasMaxLength(StockDocumentLine.ItemNameMaxLength).IsRequired();
        builder.Property(x => x.BaseUnit).HasMaxLength(StockDocumentLine.UnitMaxLength).IsRequired();
        builder.Property(x => x.Unit).HasMaxLength(StockDocumentLine.UnitMaxLength).IsRequired();
        builder.Property(x => x.Quantity).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.LotNo).HasMaxLength(StockDocumentLine.LotNoMaxLength);
        builder.Property(x => x.ExpiryDate);
        builder.Property(x => x.SeasonId);
        builder.Property(x => x.GradeId);
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => x.OpeningBalanceId).HasDatabaseName("ix_opening_balance_line_opening_balance_id");
    }
}

// material_requisition + dòng — phiếu yêu cầu cấp phát vật tư. Bản ghi cấp nông hộ: `ix_material_requisition_tenant_household_active` phục vụ bộ lọc HouseholdScope. Không `xmin`: không sửa; duyệt, từ chối
// khoá dòng FOR UPDATE nên hai người cùng xử lý không lệch token.
internal sealed class MaterialRequisitionConfiguration : IEntityTypeConfiguration<MaterialRequisition>
{
    public void Configure(EntityTypeBuilder<MaterialRequisition> builder)
    {
        builder.ToTable("material_requisition", t =>
        {
            t.HasCheckConstraint("ck_material_requisition_status", UnitChecks.In("status", RequisitionStatusCodes.All));
            t.HasCheckConstraint("ck_material_requisition_processed", "(status = 'PENDING') = (approved_at IS NULL)");
            t.HasCheckConstraint("ck_material_requisition_reject_reason", "(status = 'REJECTED') = (reject_reason IS NOT NULL)");
        });
        builder.HasKey(x => x.Id).HasName("pk_material_requisition");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.DocNo).HasMaxLength(StockDocument.DocNoMaxLength).IsRequired();
        builder.Property(x => x.HouseholdId).IsRequired();
        builder.Property(x => x.RequestDate).IsRequired();
        builder.Property(x => x.Status).HasMaxLength(RequisitionStatusCodes.MaxLength).IsRequired();
        builder.Property(x => x.Note).HasMaxLength(MaterialRequisition.NoteMaxLength);
        builder.Property(x => x.DiseaseDiaryId);
        builder.Property(x => x.ApprovedBy).HasMaxLength(100);
        builder.Property(x => x.ApprovedAt);
        builder.Property(x => x.RejectReason).HasMaxLength(MaterialRequisition.RejectReasonMaxLength);
        builder.Property(x => x.IssueDocumentId);
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<Domain.Households.Household>()
            .WithMany()
            .HasForeignKey(x => x.HouseholdId)
            .HasConstraintName("fk_material_requisition_household_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<Domain.DiseaseDiaries.DiseaseDiary>()
            .WithMany()
            .HasForeignKey(x => x.DiseaseDiaryId)
            .HasConstraintName("fk_material_requisition_disease_diary_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne<StockDocument>()
            .WithMany()
            .HasForeignKey(x => x.IssueDocumentId)
            .HasConstraintName("fk_material_requisition_issue_document_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasMany(x => x.Lines)
            .WithOne()
            .HasForeignKey(x => x.RequisitionId)
            .HasConstraintName("fk_material_requisition_line_requisition_id")
            .OnDelete(DeleteBehavior.Restrict);
        builder.Navigation(x => x.Lines).UsePropertyAccessMode(PropertyAccessMode.Field);
        builder.Ignore(x => x.ActiveLines); // thuộc tính đọc thuần, EF không được tự nhận là điều hướng thứ hai

        builder.HasIndex(x => new { x.TenantId, x.DocNo })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ux_material_requisition_tenant_doc_no_active");

        builder.HasIndex(x => new { x.TenantId, x.HouseholdId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_material_requisition_tenant_household_active");

        builder.HasIndex(x => new { x.TenantId, x.RequestDate })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_material_requisition_tenant_date_active");

        builder.HasIndex(x => x.DiseaseDiaryId).HasDatabaseName("ix_material_requisition_disease_diary_id");
        builder.HasIndex(x => x.IssueDocumentId).HasDatabaseName("ix_material_requisition_issue_document_id");
    }
}

internal sealed class MaterialRequisitionLineConfiguration : IEntityTypeConfiguration<MaterialRequisitionLine>
{
    public void Configure(EntityTypeBuilder<MaterialRequisitionLine> builder)
    {
        builder.ToTable("material_requisition_line", t =>
        {
            t.HasCheckConstraint("ck_material_requisition_line_item_type", UnitChecks.In("item_type", StockItemTypes.MaterialTypes));
            t.HasCheckConstraint("ck_material_requisition_line_quantity", "quantity > 0");
            t.HasCheckConstraint("ck_material_requisition_line_sort_order", "sort_order >= 1");
        });
        builder.HasKey(x => x.Id).HasName("pk_material_requisition_line");

        builder.Property(x => x.Id).ValueGeneratedNever();

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.RequisitionId).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.ItemType).HasMaxLength(StockItemTypes.MaxLength).IsRequired();
        builder.Property(x => x.ItemId).IsRequired();
        builder.Property(x => x.ItemCode).HasMaxLength(StockDocumentLine.ItemCodeMaxLength).IsRequired();
        builder.Property(x => x.ItemName).HasMaxLength(StockDocumentLine.ItemNameMaxLength).IsRequired();
        builder.Property(x => x.Unit).HasMaxLength(StockDocumentLine.UnitMaxLength).IsRequired();
        builder.Property(x => x.Quantity).HasPrecision(18, 4).IsRequired();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasIndex(x => x.RequisitionId).HasDatabaseName("ix_material_requisition_line_requisition_id");
    }
}

// product_classification — Phân loại sản phẩm hai cấp của kho nông sản (pha 5; spec nong-san-cau-hinh-kho NSCH-US-04). Tên duy nhất trong cùng cấp, không phân biệt hoa thường, trong bản chưa xoá;
// cha là khoá ngoại tự tham chiếu. Nút lá là giá trị của cột `grade_id` ở bảng tồn, dòng chứng từ, kiểm kê, tồn đầu kỳ (không khoá ngoại — như `season_id`, ADR-0180 quyết định 2).
internal sealed class ProductClassificationConfiguration : IEntityTypeConfiguration<ProductClassification>
{
    public void Configure(EntityTypeBuilder<ProductClassification> builder)
    {
        builder.ToTable("product_classification", t => t.HasCheckConstraint("ck_product_classification_sort_order", "sort_order >= 0"));
        builder.HasKey(x => x.Id).HasName("pk_product_classification");

        builder.Property(x => x.TenantId).IsRequired();
        builder.Property(x => x.ParentId);
        builder.Property(x => x.Name).HasMaxLength(ProductClassification.NameMaxLength).IsRequired().UseCollation(CoreSchema.QualifiedViVnCollation);
        builder.Property(x => x.NameKey).HasMaxLength(ProductClassification.NameMaxLength).IsRequired();
        builder.Property(x => x.SortOrder).IsRequired();
        builder.Property(x => x.IsActive).IsRequired();
        builder.Property(x => x.Version).IsRowVersion();
        builder.Property(x => x.CreatedBy).HasMaxLength(100);
        builder.Property(x => x.UpdatedBy).HasMaxLength(100);

        builder.HasOne<ProductClassification>()
            .WithMany()
            .HasForeignKey(x => x.ParentId)
            .HasConstraintName("fk_product_classification_parent_id")
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.TenantId, x.ParentId, x.NameKey })
            .IsUnique()
            .HasFilter("is_deleted = false")
            .AreNullsDistinct(false)
            .HasDatabaseName("ux_product_classification_tenant_parent_name_active");

        builder.HasIndex(x => new { x.TenantId, x.ParentId })
            .HasFilter("is_deleted = false")
            .HasDatabaseName("ix_product_classification_tenant_parent_active");
    }
}
