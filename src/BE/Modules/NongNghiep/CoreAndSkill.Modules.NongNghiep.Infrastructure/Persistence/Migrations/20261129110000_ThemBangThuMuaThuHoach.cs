using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    // Năm bảng của pha 4 (luồng C): procurement_plan, procurement_period (kế hoạch thu mua và đợt, cấp nhóm), purchase_order, purchase_order_sub_product (phiếu thu mua và sản phẩm phụ, cấp nông hộ),
    // sale_request (phiếu yêu cầu bán hàng, cấp nông hộ). Mã chứng từ cấp từ bộ đếm của module (`document_sequence`), không có dãy riêng.
    // Script database/scripts/modules/nong-nghiep/0022__nong-nghiep__them-bang-thu-mua-thu-hoach.sql. Sinh bằng `dotnet ef migrations add` trong bản sao riêng của cây mã (không chạm snapshot chung
    // khi ba luồng chạy song song), rồi hợp khối entity vào NongNghiepDbContextModelSnapshot.
    /// <inheritdoc />
    public partial class ThemBangThuMuaThuHoach : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "procurement_plan",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    season_id = table.Column<Guid>(type: "uuid", nullable: false),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false, collation: "core.vi_vn"),
                    forecast_period_id = table.Column<Guid>(type: "uuid", nullable: true),
                    agri_product_id = table.Column<Guid>(type: "uuid", nullable: false),
                    start_date = table.Column<DateOnly>(type: "date", nullable: false),
                    end_date = table.Column<DateOnly>(type: "date", nullable: false),
                    delay_days = table.Column<int>(type: "integer", nullable: true),
                    note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    confirmed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    completed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_procurement_plan", x => x.id);
                    table.CheckConstraint("ck_procurement_plan_confirmed", "(status = 'CREATED') = (confirmed_at IS NULL)");
                    table.CheckConstraint("ck_procurement_plan_dates", "end_date >= start_date");
                    table.CheckConstraint("ck_procurement_plan_delay_days", "delay_days IS NULL OR delay_days >= 0");
                    table.CheckConstraint("ck_procurement_plan_status", "status IN ('CREATED', 'IN_PROGRESS', 'COMPLETED')");
                    table.ForeignKey(
                        name: "fk_procurement_plan_agri_product_id",
                        column: x => x.agri_product_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "agri_product",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_procurement_plan_forecast_period_id",
                        column: x => x.forecast_period_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "yield_forecast_period",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_procurement_plan_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_procurement_plan_season_id",
                        column: x => x.season_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "season",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "sale_request",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    name = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false, collation: "core.vi_vn"),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    season_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    plot_id = table.Column<Guid>(type: "uuid", nullable: false),
                    agri_product_id = table.Column<Guid>(type: "uuid", nullable: false),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    expected_harvest_date = table.Column<DateOnly>(type: "date", nullable: true),
                    note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    submitted_date = table.Column<DateOnly>(type: "date", nullable: false),
                    status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    handled_by_user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    handled_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    handled_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    reject_reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_sale_request", x => x.id);
                    table.CheckConstraint("ck_sale_request_handled", "(status = 'PENDING') = (handled_at IS NULL)");
                    table.CheckConstraint("ck_sale_request_quantity", "quantity > 0");
                    table.CheckConstraint("ck_sale_request_reject_reason", "(status = 'REJECTED') = (reject_reason IS NOT NULL)");
                    table.CheckConstraint("ck_sale_request_status", "status IN ('PENDING', 'CONFIRMED', 'REJECTED')");
                    table.ForeignKey(
                        name: "fk_sale_request_agri_product_id",
                        column: x => x.agri_product_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "agri_product",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_sale_request_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_sale_request_plot_id",
                        column: x => x.plot_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "plot",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_sale_request_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_sale_request_season_id",
                        column: x => x.season_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "season",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "procurement_period",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    procurement_plan_id = table.Column<Guid>(type: "uuid", nullable: false),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    start_date = table.Column<DateOnly>(type: "date", nullable: false),
                    end_date = table.Column<DateOnly>(type: "date", nullable: false),
                    forecast_quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: true),
                    planned_quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: true),
                    unit_price = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: true),
                    responsible_user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_procurement_period", x => x.id);
                    table.CheckConstraint("ck_procurement_period_dates", "end_date >= start_date");
                    table.CheckConstraint("ck_procurement_period_forecast_quantity", "forecast_quantity IS NULL OR forecast_quantity >= 0");
                    table.CheckConstraint("ck_procurement_period_planned_quantity", "planned_quantity IS NULL OR planned_quantity >= 0");
                    table.CheckConstraint("ck_procurement_period_unit_price", "unit_price IS NULL OR unit_price >= 0");
                    table.ForeignKey(
                        name: "fk_procurement_period_procurement_plan_id",
                        column: x => x.procurement_plan_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "procurement_plan",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_procurement_period_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "purchase_order",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    season_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    procurement_plan_id = table.Column<Guid>(type: "uuid", nullable: true),
                    procurement_period_id = table.Column<Guid>(type: "uuid", nullable: true),
                    harvest_round = table.Column<int>(type: "integer", nullable: false),
                    plot_id = table.Column<Guid>(type: "uuid", nullable: true),
                    agri_product_id = table.Column<Guid>(type: "uuid", nullable: false),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    unit_price = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    total_amount = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    debt_amount = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    expiry_date = table.Column<DateOnly>(type: "date", nullable: false),
                    purchase_date = table.Column<DateOnly>(type: "date", nullable: false),
                    quality_pass_rate = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: true),
                    note = table.Column<string>(type: "character varying(3000)", maxLength: 3000, nullable: true),
                    status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    completed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    completed_date = table.Column<DateOnly>(type: "date", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_purchase_order", x => x.id);
                    table.CheckConstraint("ck_purchase_order_amounts", "unit_price >= 0 AND total_amount >= 0 AND debt_amount >= 0 AND debt_amount <= total_amount");
                    table.CheckConstraint("ck_purchase_order_completed", "(status = 'COMPLETED') = (completed_at IS NOT NULL)");
                    table.CheckConstraint("ck_purchase_order_harvest_round", "harvest_round >= 1");
                    table.CheckConstraint("ck_purchase_order_kind", "kind IN ('PLANNED', 'OTHER')");
                    table.CheckConstraint("ck_purchase_order_kind_shape", "(kind = 'PLANNED') = (procurement_plan_id IS NOT NULL) AND (procurement_plan_id IS NULL) = (procurement_period_id IS NULL)");
                    table.CheckConstraint("ck_purchase_order_quality_rate", "quality_pass_rate IS NULL OR (quality_pass_rate >= 0 AND quality_pass_rate <= 100)");
                    table.CheckConstraint("ck_purchase_order_quantity", "quantity > 0");
                    table.CheckConstraint("ck_purchase_order_status", "status IN ('DRAFT', 'COMPLETED')");
                    table.ForeignKey(
                        name: "fk_purchase_order_agri_product_id",
                        column: x => x.agri_product_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "agri_product",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_purchase_order_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_purchase_order_plot_id",
                        column: x => x.plot_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "plot",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_purchase_order_procurement_period_id",
                        column: x => x.procurement_period_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "procurement_period",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_purchase_order_procurement_plan_id",
                        column: x => x.procurement_plan_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "procurement_plan",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_purchase_order_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_purchase_order_season_id",
                        column: x => x.season_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "season",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "purchase_order_sub_product",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    purchase_order_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    agri_product_id = table.Column<Guid>(type: "uuid", nullable: false),
                    quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    unit_price = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    amount = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_purchase_order_sub_product", x => x.id);
                    table.CheckConstraint("ck_purchase_order_sub_product_amounts", "unit_price >= 0 AND amount >= 0");
                    table.CheckConstraint("ck_purchase_order_sub_product_quantity", "quantity > 0");
                    table.ForeignKey(
                        name: "fk_purchase_order_sub_product_agri_product_id",
                        column: x => x.agri_product_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "agri_product",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_purchase_order_sub_product_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_purchase_order_sub_product_purchase_order_id",
                        column: x => x.purchase_order_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "purchase_order",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_procurement_period_procurement_plan_id",
                schema: "nong_nghiep",
                table: "procurement_period",
                column: "procurement_plan_id");

            migrationBuilder.CreateIndex(
                name: "ix_procurement_period_production_group_id",
                schema: "nong_nghiep",
                table: "procurement_period",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_procurement_period_tenant_group_active",
                schema: "nong_nghiep",
                table: "procurement_period",
                columns: new[] { "tenant_id", "production_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_procurement_period_tenant_plan_sort_active",
                schema: "nong_nghiep",
                table: "procurement_period",
                columns: new[] { "tenant_id", "procurement_plan_id", "sort_order" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_procurement_plan_agri_product_id",
                schema: "nong_nghiep",
                table: "procurement_plan",
                column: "agri_product_id");

            migrationBuilder.CreateIndex(
                name: "ix_procurement_plan_forecast_period_id",
                schema: "nong_nghiep",
                table: "procurement_plan",
                column: "forecast_period_id");

            migrationBuilder.CreateIndex(
                name: "ix_procurement_plan_production_group_id",
                schema: "nong_nghiep",
                table: "procurement_plan",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_procurement_plan_season_id",
                schema: "nong_nghiep",
                table: "procurement_plan",
                column: "season_id");

            migrationBuilder.CreateIndex(
                name: "ix_procurement_plan_tenant_group_active",
                schema: "nong_nghiep",
                table: "procurement_plan",
                columns: new[] { "tenant_id", "production_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_procurement_plan_tenant_season_active",
                schema: "nong_nghiep",
                table: "procurement_plan",
                columns: new[] { "tenant_id", "season_id", "start_date" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_agri_product_id",
                schema: "nong_nghiep",
                table: "purchase_order",
                column: "agri_product_id");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_household_id",
                schema: "nong_nghiep",
                table: "purchase_order",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_plot_id",
                schema: "nong_nghiep",
                table: "purchase_order",
                column: "plot_id");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_procurement_period_id",
                schema: "nong_nghiep",
                table: "purchase_order",
                column: "procurement_period_id");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_procurement_plan_id",
                schema: "nong_nghiep",
                table: "purchase_order",
                column: "procurement_plan_id");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_production_group_id",
                schema: "nong_nghiep",
                table: "purchase_order",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_season_id",
                schema: "nong_nghiep",
                table: "purchase_order",
                column: "season_id");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_tenant_household_active",
                schema: "nong_nghiep",
                table: "purchase_order",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_tenant_kind_status_date_active",
                schema: "nong_nghiep",
                table: "purchase_order",
                columns: new[] { "tenant_id", "kind", "status", "purchase_date" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_tenant_plan_active",
                schema: "nong_nghiep",
                table: "purchase_order",
                columns: new[] { "tenant_id", "procurement_plan_id" },
                filter: "is_deleted = false AND procurement_plan_id IS NOT NULL");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_tenant_season_round_active",
                schema: "nong_nghiep",
                table: "purchase_order",
                columns: new[] { "tenant_id", "season_id", "harvest_round" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_purchase_order_tenant_code_active",
                schema: "nong_nghiep",
                table: "purchase_order",
                columns: new[] { "tenant_id", "code" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_sub_product_agri_product_id",
                schema: "nong_nghiep",
                table: "purchase_order_sub_product",
                column: "agri_product_id");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_sub_product_household_id",
                schema: "nong_nghiep",
                table: "purchase_order_sub_product",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_sub_product_purchase_order_id",
                schema: "nong_nghiep",
                table: "purchase_order_sub_product",
                column: "purchase_order_id");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_sub_product_tenant_household_active",
                schema: "nong_nghiep",
                table: "purchase_order_sub_product",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_purchase_order_sub_product_tenant_order_sort_active",
                schema: "nong_nghiep",
                table: "purchase_order_sub_product",
                columns: new[] { "tenant_id", "purchase_order_id", "sort_order" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_sale_request_agri_product_id",
                schema: "nong_nghiep",
                table: "sale_request",
                column: "agri_product_id");

            migrationBuilder.CreateIndex(
                name: "ix_sale_request_household_id",
                schema: "nong_nghiep",
                table: "sale_request",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_sale_request_plot_id",
                schema: "nong_nghiep",
                table: "sale_request",
                column: "plot_id");

            migrationBuilder.CreateIndex(
                name: "ix_sale_request_production_group_id",
                schema: "nong_nghiep",
                table: "sale_request",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_sale_request_season_id",
                schema: "nong_nghiep",
                table: "sale_request",
                column: "season_id");

            migrationBuilder.CreateIndex(
                name: "ix_sale_request_tenant_household_active",
                schema: "nong_nghiep",
                table: "sale_request",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_sale_request_tenant_season_active",
                schema: "nong_nghiep",
                table: "sale_request",
                columns: new[] { "tenant_id", "season_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_sale_request_tenant_status_date_active",
                schema: "nong_nghiep",
                table: "sale_request",
                columns: new[] { "tenant_id", "status", "submitted_date" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_sale_request_tenant_code_active",
                schema: "nong_nghiep",
                table: "sale_request",
                columns: new[] { "tenant_id", "code" },
                unique: true,
                filter: "is_deleted = false");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "purchase_order_sub_product",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "sale_request",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "purchase_order",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "procurement_period",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "procurement_plan",
                schema: "nong_nghiep");
        }
    }
}
