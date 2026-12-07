using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    // Pha 3 (kho vật tư) — 15 bảng của lõi chứng từ kho dùng chung vật tư/nông sản (ADR-0180 quyết định 2): warehouse, warehouse_config, document_numbering, document_sequence, stock_document (+ dòng), stock_balance,
    // stock_ledger_entry, fiscal_year_close, stocktake (+ dòng), opening_balance (+ dòng) và material_requisition (+ dòng). Sinh bằng `dotnet ef migrations add` trên bản sao chỉ có model nền + lượt kho, rồi đặt dải timestamp
    // 20261129010100 của lượt này; thêm COMMENT ON INDEX cho dấu nghiệm thu của số chứng từ. Script database/scripts/modules/nong-nghiep/0012__nong-nghiep__them-bang-kho-vat-tu.sql.
    /// <inheritdoc />
    public partial class ThemBangKhoVatTu : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "document_numbering",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    doc_type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    display_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    prefix = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    separator = table.Column<string>(type: "character varying(1)", maxLength: 1, nullable: false),
                    digits = table.Column<int>(type: "integer", nullable: false),
                    max_length = table.Column<int>(type: "integer", nullable: false),
                    reset_enabled = table.Column<bool>(type: "boolean", nullable: false),
                    reset_period = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    cycle_separator = table.Column<string>(type: "character varying(1)", maxLength: 1, nullable: true),
                    year_format = table.Column<string>(type: "character varying(4)", maxLength: 4, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_document_numbering", x => x.id);
                    table.CheckConstraint("ck_document_numbering_digits", "digits BETWEEN 1 AND 10");
                    table.CheckConstraint("ck_document_numbering_doc_type", "doc_type IN ('RECEIPT', 'ISSUE', 'TRANSFER', 'STOCKTAKE')");
                    table.CheckConstraint("ck_document_numbering_item_kind", "item_kind IN ('MATERIAL', 'PRODUCE')");
                    table.CheckConstraint("ck_document_numbering_max_length", "max_length BETWEEN 5 AND 50");
                    table.CheckConstraint("ck_document_numbering_reset", "(reset_enabled AND reset_period IN ('MONTH', 'YEAR') AND year_format IN ('yyyy', 'yy') AND cycle_separator IS NOT NULL) OR (NOT reset_enabled AND reset_period IS NULL AND year_format IS NULL AND cycle_separator IS NULL)");
                });

            migrationBuilder.CreateTable(
                name: "document_sequence",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sequence_key = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    period_key = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    last_value = table.Column<long>(type: "bigint", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_document_sequence", x => x.id);
                    table.CheckConstraint("ck_document_sequence_last_value", "last_value >= 0");
                });

            migrationBuilder.CreateTable(
                name: "stock_document",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    doc_type = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    business_type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    doc_no = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    doc_date = table.Column<DateOnly>(type: "date", nullable: false),
                    note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    is_system_generated = table.Column<bool>(type: "boolean", nullable: false),
                    source_document_id = table.Column<Guid>(type: "uuid", nullable: true),
                    origin_type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    origin_id = table.Column<Guid>(type: "uuid", nullable: true),
                    recipient_type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    recipient_id = table.Column<Guid>(type: "uuid", nullable: true),
                    posted_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    posted_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_stock_document", x => x.id);
                    table.CheckConstraint("ck_stock_document_business_type", "business_type IN ('REINSTATE', 'OTHER_IN', 'FROM_SUPPLIER', 'FROM_GROUP', 'TRANSFER_IN', 'STOCKTAKE_IN', 'YEAR_CLOSE_IN', 'OPENING', 'TO_GROUP', 'DISPOSAL', 'RETURN', 'TO_HOUSEHOLD', 'TRANSFER_OUT', 'STOCKTAKE_OUT', 'YEAR_CLOSE_OUT', 'RETURN_TO_SUPPLIER', 'USE_UP', 'OTHER_OUT', 'TRANSFER')");
                    table.CheckConstraint("ck_stock_document_doc_type", "doc_type IN ('RECEIPT', 'ISSUE', 'TRANSFER')");
                    table.CheckConstraint("ck_stock_document_item_kind", "item_kind IN ('MATERIAL', 'PRODUCE')");
                    table.CheckConstraint("ck_stock_document_origin_type", "origin_type IS NULL OR origin_type IN ('STOCKTAKE', 'REQUISITION', 'OPENING_BALANCE', 'YEAR_CLOSE')");
                    table.CheckConstraint("ck_stock_document_posted", "(status = 'POSTED') = (posted_at IS NOT NULL)");
                    table.CheckConstraint("ck_stock_document_recipient_type", "recipient_type IS NULL OR recipient_type IN ('PRODUCTION_GROUP', 'HOUSEHOLD')");
                    table.CheckConstraint("ck_stock_document_status", "status IN ('DRAFT', 'PENDING_RECEIPT', 'POSTED', 'REJECTED')");
                    table.ForeignKey(
                        name: "fk_stock_document_source_document_id",
                        column: x => x.source_document_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "stock_document",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "warehouse",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    warehouse_type = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: true),
                    province_code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    province_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    ward_code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    ward_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    address_detail = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    responsible_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    area_m2 = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: true),
                    capacity_tons = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: true),
                    description = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_warehouse", x => x.id);
                    table.CheckConstraint("ck_warehouse_item_kind", "item_kind IN ('MATERIAL', 'PRODUCE')");
                    table.CheckConstraint("ck_warehouse_measures", "(area_m2 IS NULL OR area_m2 > 0) AND (capacity_tons IS NULL OR capacity_tons > 0)");
                    table.CheckConstraint("ck_warehouse_physical_fields", "warehouse_type <> 'PHYSICAL' OR (province_code IS NOT NULL AND ward_code IS NOT NULL AND responsible_user_id IS NOT NULL AND area_m2 IS NOT NULL AND capacity_tons IS NOT NULL)");
                    table.CheckConstraint("ck_warehouse_type", "warehouse_type IN ('PHYSICAL', 'VIRTUAL')");
                    table.ForeignKey(
                        name: "fk_warehouse_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "warehouse_config",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    company_warehouse_type = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    warehouse_code_mode = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    warehouse_code_prefix = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    warehouse_code_separator = table.Column<string>(type: "character varying(1)", maxLength: 1, nullable: false),
                    warehouse_code_digits = table.Column<int>(type: "integer", nullable: false),
                    warehouse_code_max_length = table.Column<int>(type: "integer", nullable: false),
                    fiscal_year_start_month = table.Column<int>(type: "integer", nullable: false),
                    fiscal_year_start_day = table.Column<int>(type: "integer", nullable: false),
                    allow_negative_stock = table.Column<bool>(type: "boolean", nullable: false),
                    track_by_lot = table.Column<bool>(type: "boolean", nullable: false),
                    allow_negative_by_lot = table.Column<bool>(type: "boolean", nullable: false),
                    track_expiry = table.Column<bool>(type: "boolean", nullable: false),
                    expiry_warning_days = table.Column<int>(type: "integer", nullable: true),
                    track_by_season = table.Column<bool>(type: "boolean", nullable: false),
                    allow_negative_by_season = table.Column<bool>(type: "boolean", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_warehouse_config", x => x.id);
                    table.CheckConstraint("ck_warehouse_config_code_digits", "warehouse_code_digits BETWEEN 1 AND 10");
                    table.CheckConstraint("ck_warehouse_config_code_max_length", "warehouse_code_max_length BETWEEN 5 AND 50");
                    table.CheckConstraint("ck_warehouse_config_code_mode", "warehouse_code_mode IN ('AUTO', 'MANUAL')");
                    table.CheckConstraint("ck_warehouse_config_company_type", "company_warehouse_type IN ('PHYSICAL', 'VIRTUAL')");
                    table.CheckConstraint("ck_warehouse_config_expiry_warning", "(track_expiry AND expiry_warning_days > 0) OR (NOT track_expiry AND expiry_warning_days IS NULL)");
                    table.CheckConstraint("ck_warehouse_config_fiscal_start", "fiscal_year_start_month BETWEEN 1 AND 12 AND fiscal_year_start_day BETWEEN 1 AND 31");
                    table.CheckConstraint("ck_warehouse_config_item_kind", "item_kind IN ('MATERIAL', 'PRODUCE')");
                });

            migrationBuilder.CreateTable(
                name: "material_requisition",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    doc_no = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    request_date = table.Column<DateOnly>(type: "date", nullable: false),
                    status = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    note = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    disease_diary_id = table.Column<Guid>(type: "uuid", nullable: true),
                    approved_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    approved_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    reject_reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    issue_document_id = table.Column<Guid>(type: "uuid", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_material_requisition", x => x.id);
                    table.CheckConstraint("ck_material_requisition_processed", "(status = 'PENDING') = (approved_at IS NULL)");
                    table.CheckConstraint("ck_material_requisition_reject_reason", "(status = 'REJECTED') = (reject_reason IS NOT NULL)");
                    table.CheckConstraint("ck_material_requisition_status", "status IN ('PENDING', 'APPROVED', 'REJECTED')");
                    table.ForeignKey(
                        name: "fk_material_requisition_disease_diary_id",
                        column: x => x.disease_diary_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "disease_diary",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_material_requisition_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_material_requisition_issue_document_id",
                        column: x => x.issue_document_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "stock_document",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "fiscal_year_close",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    warehouse_id = table.Column<Guid>(type: "uuid", nullable: false),
                    fiscal_year = table.Column<int>(type: "integer", nullable: false),
                    closed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    closed_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    opening_balance_id = table.Column<Guid>(type: "uuid", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_fiscal_year_close", x => x.id);
                    table.CheckConstraint("ck_fiscal_year_close_item_kind", "item_kind IN ('MATERIAL', 'PRODUCE')");
                    table.ForeignKey(
                        name: "fk_fiscal_year_close_warehouse_id",
                        column: x => x.warehouse_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "warehouse",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "opening_balance",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    doc_no = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    warehouse_id = table.Column<Guid>(type: "uuid", nullable: false),
                    fiscal_year = table.Column<int>(type: "integer", nullable: false),
                    origin = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    status = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    declared_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    closed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    closed_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    note = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    stock_document_id = table.Column<Guid>(type: "uuid", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_opening_balance", x => x.id);
                    table.CheckConstraint("ck_opening_balance_closed", "(status = 'CLOSED') = (closed_at IS NOT NULL)");
                    table.CheckConstraint("ck_opening_balance_item_kind", "item_kind IN ('MATERIAL', 'PRODUCE')");
                    table.CheckConstraint("ck_opening_balance_origin", "origin IN ('INITIAL', 'CARRY_FORWARD')");
                    table.CheckConstraint("ck_opening_balance_status", "status IN ('DRAFT', 'CLOSED')");
                    table.CheckConstraint("ck_opening_balance_year", "fiscal_year BETWEEN 2000 AND 2100");
                    table.ForeignKey(
                        name: "fk_opening_balance_stock_document_id",
                        column: x => x.stock_document_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "stock_document",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_opening_balance_warehouse_id",
                        column: x => x.warehouse_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "warehouse",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "stock_balance",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    warehouse_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    item_id = table.Column<Guid>(type: "uuid", nullable: false),
                    lot_no = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    season_id = table.Column<Guid>(type: "uuid", nullable: true),
                    grade_id = table.Column<Guid>(type: "uuid", nullable: true),
                    expiry_date = table.Column<DateOnly>(type: "date", nullable: true),
                    quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_stock_balance", x => x.id);
                    table.CheckConstraint("ck_stock_balance_item_type", "item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT', 'AGRI_PRODUCT')");
                    table.ForeignKey(
                        name: "fk_stock_balance_warehouse_id",
                        column: x => x.warehouse_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "warehouse",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "stock_document_line",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    stock_document_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    warehouse_id = table.Column<Guid>(type: "uuid", nullable: true),
                    counter_warehouse_id = table.Column<Guid>(type: "uuid", nullable: true),
                    item_type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    item_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    item_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    base_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    base_quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    lot_no = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    expiry_date = table.Column<DateOnly>(type: "date", nullable: true),
                    season_id = table.Column<Guid>(type: "uuid", nullable: true),
                    grade_id = table.Column<Guid>(type: "uuid", nullable: true),
                    reason = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_stock_document_line", x => x.id);
                    table.CheckConstraint("ck_stock_document_line_item_type", "item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT', 'AGRI_PRODUCT')");
                    table.CheckConstraint("ck_stock_document_line_quantity", "quantity > 0 AND base_quantity > 0");
                    table.CheckConstraint("ck_stock_document_line_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_stock_document_line_counter_warehouse_id",
                        column: x => x.counter_warehouse_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "warehouse",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_stock_document_line_stock_document_id",
                        column: x => x.stock_document_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "stock_document",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_stock_document_line_warehouse_id",
                        column: x => x.warehouse_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "warehouse",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "stocktake",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    doc_no = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    warehouse_id = table.Column<Guid>(type: "uuid", nullable: false),
                    stocktake_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    balanced_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    balanced_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_stocktake", x => x.id);
                    table.CheckConstraint("ck_stocktake_balanced", "(status = 'BALANCED') = (balanced_at IS NOT NULL)");
                    table.CheckConstraint("ck_stocktake_item_kind", "item_kind IN ('MATERIAL', 'PRODUCE')");
                    table.CheckConstraint("ck_stocktake_status", "status IN ('IN_PROGRESS', 'BALANCED')");
                    table.ForeignKey(
                        name: "fk_stocktake_warehouse_id",
                        column: x => x.warehouse_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "warehouse",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "material_requisition_line",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    requisition_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    item_type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    item_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    item_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_material_requisition_line", x => x.id);
                    table.CheckConstraint("ck_material_requisition_line_item_type", "item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT')");
                    table.CheckConstraint("ck_material_requisition_line_quantity", "quantity > 0");
                    table.CheckConstraint("ck_material_requisition_line_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_material_requisition_line_requisition_id",
                        column: x => x.requisition_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "material_requisition",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "opening_balance_line",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    opening_balance_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    item_type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    item_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    item_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    base_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    lot_no = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    expiry_date = table.Column<DateOnly>(type: "date", nullable: true),
                    season_id = table.Column<Guid>(type: "uuid", nullable: true),
                    grade_id = table.Column<Guid>(type: "uuid", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_opening_balance_line", x => x.id);
                    table.CheckConstraint("ck_opening_balance_line_item_type", "item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT', 'AGRI_PRODUCT')");
                    table.CheckConstraint("ck_opening_balance_line_quantity", "quantity > 0");
                    table.CheckConstraint("ck_opening_balance_line_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_opening_balance_line_opening_balance_id",
                        column: x => x.opening_balance_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "opening_balance",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "stock_ledger_entry",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    stock_document_id = table.Column<Guid>(type: "uuid", nullable: false),
                    stock_document_line_id = table.Column<Guid>(type: "uuid", nullable: false),
                    warehouse_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    item_id = table.Column<Guid>(type: "uuid", nullable: false),
                    lot_no = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    season_id = table.Column<Guid>(type: "uuid", nullable: true),
                    grade_id = table.Column<Guid>(type: "uuid", nullable: true),
                    quantity_delta = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    balance_after = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    posted_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_stock_ledger_entry", x => x.id);
                    table.CheckConstraint("ck_stock_ledger_entry_item_type", "item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT', 'AGRI_PRODUCT')");
                    table.ForeignKey(
                        name: "fk_stock_ledger_entry_stock_document_id",
                        column: x => x.stock_document_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "stock_document",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_stock_ledger_entry_stock_document_line_id",
                        column: x => x.stock_document_line_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "stock_document_line",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_stock_ledger_entry_warehouse_id",
                        column: x => x.warehouse_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "warehouse",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "stocktake_line",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    stocktake_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    item_type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    item_id = table.Column<Guid>(type: "uuid", nullable: false),
                    item_code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    item_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    base_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    lot_no = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    expiry_date = table.Column<DateOnly>(type: "date", nullable: true),
                    season_id = table.Column<Guid>(type: "uuid", nullable: true),
                    grade_id = table.Column<Guid>(type: "uuid", nullable: true),
                    book_quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    actual_quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    reason = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_stocktake_line", x => x.id);
                    table.CheckConstraint("ck_stocktake_line_actual", "actual_quantity >= 0");
                    table.CheckConstraint("ck_stocktake_line_item_type", "item_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'EQUIPMENT', 'AGRI_PRODUCT')");
                    table.CheckConstraint("ck_stocktake_line_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_stocktake_line_stocktake_id",
                        column: x => x.stocktake_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "stocktake",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ux_document_numbering_tenant_kind_type_active",
                schema: "nong_nghiep",
                table: "document_numbering",
                columns: new[] { "tenant_id", "item_kind", "doc_type" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_document_sequence_tenant_key_period_active",
                schema: "nong_nghiep",
                table: "document_sequence",
                columns: new[] { "tenant_id", "sequence_key", "period_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_fiscal_year_close_warehouse_id",
                schema: "nong_nghiep",
                table: "fiscal_year_close",
                column: "warehouse_id");

            migrationBuilder.CreateIndex(
                name: "ux_fiscal_year_close_tenant_warehouse_year_active",
                schema: "nong_nghiep",
                table: "fiscal_year_close",
                columns: new[] { "tenant_id", "warehouse_id", "fiscal_year" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_material_requisition_disease_diary_id",
                schema: "nong_nghiep",
                table: "material_requisition",
                column: "disease_diary_id");

            migrationBuilder.CreateIndex(
                name: "ix_material_requisition_household_id",
                schema: "nong_nghiep",
                table: "material_requisition",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_material_requisition_issue_document_id",
                schema: "nong_nghiep",
                table: "material_requisition",
                column: "issue_document_id");

            migrationBuilder.CreateIndex(
                name: "ix_material_requisition_tenant_date_active",
                schema: "nong_nghiep",
                table: "material_requisition",
                columns: new[] { "tenant_id", "request_date" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_material_requisition_tenant_household_active",
                schema: "nong_nghiep",
                table: "material_requisition",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_material_requisition_tenant_doc_no_active",
                schema: "nong_nghiep",
                table: "material_requisition",
                columns: new[] { "tenant_id", "doc_no" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_material_requisition_line_requisition_id",
                schema: "nong_nghiep",
                table: "material_requisition_line",
                column: "requisition_id");

            migrationBuilder.CreateIndex(
                name: "ix_opening_balance_stock_document_id",
                schema: "nong_nghiep",
                table: "opening_balance",
                column: "stock_document_id");

            migrationBuilder.CreateIndex(
                name: "ix_opening_balance_warehouse_id",
                schema: "nong_nghiep",
                table: "opening_balance",
                column: "warehouse_id");

            migrationBuilder.CreateIndex(
                name: "ux_opening_balance_tenant_kind_doc_no_active",
                schema: "nong_nghiep",
                table: "opening_balance",
                columns: new[] { "tenant_id", "item_kind", "doc_no" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_opening_balance_tenant_warehouse_year_active",
                schema: "nong_nghiep",
                table: "opening_balance",
                columns: new[] { "tenant_id", "warehouse_id", "fiscal_year" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_opening_balance_line_opening_balance_id",
                schema: "nong_nghiep",
                table: "opening_balance_line",
                column: "opening_balance_id");

            migrationBuilder.CreateIndex(
                name: "ix_stock_balance_tenant_item_active",
                schema: "nong_nghiep",
                table: "stock_balance",
                columns: new[] { "tenant_id", "item_type", "item_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_stock_balance_warehouse_id",
                schema: "nong_nghiep",
                table: "stock_balance",
                column: "warehouse_id");

            migrationBuilder.CreateIndex(
                name: "ux_stock_balance_tenant_dimension_active",
                schema: "nong_nghiep",
                table: "stock_balance",
                columns: new[] { "tenant_id", "warehouse_id", "item_type", "item_id", "lot_no", "season_id", "grade_id" },
                unique: true,
                filter: "is_deleted = false")
                .Annotation("Npgsql:NullsDistinct", false);

            migrationBuilder.CreateIndex(
                name: "ix_stock_document_source_document_id",
                schema: "nong_nghiep",
                table: "stock_document",
                column: "source_document_id");

            migrationBuilder.CreateIndex(
                name: "ix_stock_document_tenant_kind_type_date_active",
                schema: "nong_nghiep",
                table: "stock_document",
                columns: new[] { "tenant_id", "item_kind", "doc_type", "doc_date" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_stock_document_tenant_origin_active",
                schema: "nong_nghiep",
                table: "stock_document",
                columns: new[] { "tenant_id", "origin_type", "origin_id" },
                filter: "is_deleted = false AND origin_id IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "ux_stock_document_tenant_kind_doc_no",
                schema: "nong_nghiep",
                table: "stock_document",
                columns: new[] { "tenant_id", "item_kind", "doc_no" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "ix_stock_document_line_counter_warehouse_id",
                schema: "nong_nghiep",
                table: "stock_document_line",
                column: "counter_warehouse_id");

            migrationBuilder.CreateIndex(
                name: "ix_stock_document_line_stock_document_id",
                schema: "nong_nghiep",
                table: "stock_document_line",
                column: "stock_document_id");

            migrationBuilder.CreateIndex(
                name: "ix_stock_document_line_tenant_item_active",
                schema: "nong_nghiep",
                table: "stock_document_line",
                columns: new[] { "tenant_id", "item_type", "item_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_stock_document_line_tenant_warehouse_active",
                schema: "nong_nghiep",
                table: "stock_document_line",
                columns: new[] { "tenant_id", "warehouse_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_stock_document_line_warehouse_id",
                schema: "nong_nghiep",
                table: "stock_document_line",
                column: "warehouse_id");

            migrationBuilder.CreateIndex(
                name: "ix_stock_ledger_entry_stock_document_id",
                schema: "nong_nghiep",
                table: "stock_ledger_entry",
                column: "stock_document_id");

            migrationBuilder.CreateIndex(
                name: "ix_stock_ledger_entry_stock_document_line_id",
                schema: "nong_nghiep",
                table: "stock_ledger_entry",
                column: "stock_document_line_id");

            migrationBuilder.CreateIndex(
                name: "ix_stock_ledger_entry_tenant_warehouse_item",
                schema: "nong_nghiep",
                table: "stock_ledger_entry",
                columns: new[] { "tenant_id", "warehouse_id", "item_type", "item_id" });

            migrationBuilder.CreateIndex(
                name: "ix_stock_ledger_entry_warehouse_id",
                schema: "nong_nghiep",
                table: "stock_ledger_entry",
                column: "warehouse_id");

            migrationBuilder.CreateIndex(
                name: "ix_stocktake_tenant_at_active",
                schema: "nong_nghiep",
                table: "stocktake",
                columns: new[] { "tenant_id", "stocktake_at" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_stocktake_warehouse_id",
                schema: "nong_nghiep",
                table: "stocktake",
                column: "warehouse_id");

            migrationBuilder.CreateIndex(
                name: "ux_stocktake_tenant_kind_doc_no_active",
                schema: "nong_nghiep",
                table: "stocktake",
                columns: new[] { "tenant_id", "item_kind", "doc_no" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_stocktake_tenant_warehouse_in_progress",
                schema: "nong_nghiep",
                table: "stocktake",
                columns: new[] { "tenant_id", "warehouse_id" },
                unique: true,
                filter: "status = 'IN_PROGRESS' AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_stocktake_line_stocktake_id",
                schema: "nong_nghiep",
                table: "stocktake_line",
                column: "stocktake_id");

            migrationBuilder.CreateIndex(
                name: "ix_warehouse_production_group_id",
                schema: "nong_nghiep",
                table: "warehouse",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_warehouse_tenant_group_active",
                schema: "nong_nghiep",
                table: "warehouse",
                columns: new[] { "tenant_id", "production_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_warehouse_tenant_kind_code_active",
                schema: "nong_nghiep",
                table: "warehouse",
                columns: new[] { "tenant_id", "item_kind", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_warehouse_config_tenant_kind_active",
                schema: "nong_nghiep",
                table: "warehouse_config",
                columns: new[] { "tenant_id", "item_kind" },
                unique: true,
                filter: "is_deleted = false");

            // EF Core / Npgsql không mô tả được comment của index nên dùng migrationBuilder.Sql (cùng khuôn GanDauUniqueKhongLocIsDeleted của trung-tam). Dấu `nghiem-thu:unique-khong-loc-is-deleted` cho phép S11-3 của
            // database/van-hanh/nghiem-thu.sql bỏ qua index duy nhất KHÔNG lọc is_deleted này: số chứng từ duy nhất mãi mãi, kể cả nháp đã xoá (ADR-0180 quyết định 2, 4.4).
            migrationBuilder.Sql("""
                COMMENT ON INDEX nong_nghiep.ux_stock_document_tenant_kind_doc_no IS 'nghiem-thu:unique-khong-loc-is-deleted - so chung tu duy nhat vinh vien, ke ca nhap da xoa, khong cap lai (KHO-AC-03.2, ADR-0180)';
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "document_numbering",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "document_sequence",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "fiscal_year_close",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "material_requisition_line",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "opening_balance_line",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "stock_balance",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "stock_ledger_entry",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "stocktake_line",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "warehouse_config",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "material_requisition",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "opening_balance",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "stock_document_line",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "stocktake",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "stock_document",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "warehouse",
                schema: "nong_nghiep");
        }
    }
}
