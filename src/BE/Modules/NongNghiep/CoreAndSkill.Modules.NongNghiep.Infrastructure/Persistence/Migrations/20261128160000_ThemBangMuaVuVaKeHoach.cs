using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangMuaVuVaKeHoach : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "season",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    name_key = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    field = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    crop_species_id = table.Column<Guid>(type: "uuid", nullable: false),
                    crop_variety_id = table.Column<Guid>(type: "uuid", nullable: true),
                    province_code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    season_type = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    main_product_id = table.Column<Guid>(type: "uuid", nullable: true),
                    process_id = table.Column<Guid>(type: "uuid", nullable: false),
                    process_version_no = table.Column<int>(type: "integer", nullable: false),
                    standard = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    disease_regulation_id = table.Column<Guid>(type: "uuid", nullable: true),
                    start_date = table.Column<DateOnly>(type: "date", nullable: false),
                    expected_end_date = table.Column<DateOnly>(type: "date", nullable: false),
                    harvest_from = table.Column<DateOnly>(type: "date", nullable: false),
                    harvest_to = table.Column<DateOnly>(type: "date", nullable: false),
                    last_launch_date = table.Column<DateOnly>(type: "date", nullable: false),
                    note = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    launched_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    completed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    cancelled_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    cancel_reason = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_season", x => x.id);
                    table.CheckConstraint("ck_season_cancel_reason", "(status = 'CANCELLED') = (cancel_reason IS NOT NULL)");
                    table.CheckConstraint("ck_season_dates", "expected_end_date >= start_date");
                    table.CheckConstraint("ck_season_field", "field IN ('CROP')");
                    table.CheckConstraint("ck_season_harvest", "harvest_from <= harvest_to AND harvest_from >= start_date AND harvest_to <= expected_end_date");
                    table.CheckConstraint("ck_season_last_launch_date", "last_launch_date >= start_date AND last_launch_date <= expected_end_date");
                    table.CheckConstraint("ck_season_process_version_no", "process_version_no >= 1");
                    table.CheckConstraint("ck_season_season_type", "season_type IS NULL OR season_type IN ('MAIN', 'OFF_SEASON')");
                    table.CheckConstraint("ck_season_standard", "standard IN ('VIETGAP', 'GLOBALGAP', 'LOCALGAP', 'TCVN_11041', 'ND_109_2018', 'EU_ORGANIC', 'USDA_ORGANIC', 'JAS_ORGANIC', 'CANADA_ORGANIC_COR', 'PGS_VIETNAM', 'HACCP', 'ISO_22000', 'FSSC_22000', 'BRCGS', 'ASC', 'MSC', 'RAINFOREST_ALLIANCE', 'FAIRTRADE', 'GRASP', 'ISO_22005', 'ISO_14064', 'HALAL')");
                    table.CheckConstraint("ck_season_status", "status IN ('CREATED', 'IN_SEASON', 'COMPLETED', 'CANCELLED')");
                    table.CheckConstraint("ck_season_transition_dates", "(status = 'CREATED') = (launched_at IS NULL AND completed_at IS NULL AND cancelled_at IS NULL)");
                    table.ForeignKey(
                        name: "fk_season_crop_species_id",
                        column: x => x.crop_species_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_species",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_season_crop_variety_id",
                        column: x => x.crop_variety_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_variety",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_season_disease_regulation_id",
                        column: x => x.disease_regulation_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "disease_regulation",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_season_main_product_id",
                        column: x => x.main_product_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "agri_product",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_season_process_id",
                        column: x => x.process_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_process",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_season_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "cost_plan",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    season_id = table.Column<Guid>(type: "uuid", nullable: false),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    total_estimate = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    labor_estimate = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    material_estimate = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    missing_price_item_count = table.Column<int>(type: "integer", nullable: false),
                    missing_labor_rate_count = table.Column<int>(type: "integer", nullable: false),
                    missing_materials = table.Column<string>(type: "jsonb", nullable: false, defaultValueSql: "'[]'::jsonb"),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_cost_plan", x => x.id);
                    table.CheckConstraint("ck_cost_plan_amounts", "labor_estimate >= 0 AND material_estimate >= 0 AND total_estimate = labor_estimate + material_estimate");
                    table.CheckConstraint("ck_cost_plan_missing_counts", "missing_price_item_count >= 0 AND missing_labor_rate_count >= 0");
                    table.ForeignKey(
                        name: "fk_cost_plan_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_cost_plan_season_id",
                        column: x => x.season_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "season",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "production_plan",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    season_id = table.Column<Guid>(type: "uuid", nullable: false),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_production_plan", x => x.id);
                    table.ForeignKey(
                        name: "fk_production_plan_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_production_plan_season_id",
                        column: x => x.season_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "season",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "season_plot",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    season_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    plot_id = table.Column<Guid>(type: "uuid", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_season_plot", x => x.id);
                    table.ForeignKey(
                        name: "fk_season_plot_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_season_plot_plot_id",
                        column: x => x.plot_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "plot",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_season_plot_season_id",
                        column: x => x.season_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "season",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "season_task",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    season_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    plot_id = table.Column<Guid>(type: "uuid", nullable: false),
                    template_item_id = table.Column<Guid>(type: "uuid", nullable: true),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    instruction = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    is_required = table.Column<bool>(type: "boolean", nullable: false),
                    needs_technical_check = table.Column<bool>(type: "boolean", nullable: false),
                    needs_approval = table.Column<bool>(type: "boolean", nullable: false),
                    planned_start_date = table.Column<DateOnly>(type: "date", nullable: false),
                    planned_end_date = table.Column<DateOnly>(type: "date", nullable: false),
                    status = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_season_task", x => x.id);
                    table.CheckConstraint("ck_season_task_dates", "planned_end_date >= planned_start_date");
                    table.CheckConstraint("ck_season_task_status", "status IN ('NOT_STARTED', 'PENDING_APPROVAL', 'REWORK', 'COMPLETED')");
                    table.ForeignKey(
                        name: "fk_season_task_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_season_task_plot_id",
                        column: x => x.plot_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "plot",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_season_task_season_id",
                        column: x => x.season_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "season",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_season_task_template_item_id",
                        column: x => x.template_item_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_process_item",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "cost_plan_line",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    cost_plan_id = table.Column<Guid>(type: "uuid", nullable: false),
                    template_item_id = table.Column<Guid>(type: "uuid", nullable: false),
                    task_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    plot_id = table.Column<Guid>(type: "uuid", nullable: false),
                    kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    quantity = table.Column<decimal>(type: "numeric(24,4)", precision: 24, scale: 4, nullable: true),
                    amount = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    missing_price_count = table.Column<int>(type: "integer", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_cost_plan_line", x => x.id);
                    table.CheckConstraint("ck_cost_plan_line_amount", "amount >= 0 AND missing_price_count >= 0 AND (quantity IS NULL OR quantity >= 0)");
                    table.CheckConstraint("ck_cost_plan_line_kind", "kind IN ('LABOR', 'MATERIAL')");
                    table.ForeignKey(
                        name: "fk_cost_plan_line_cost_plan_id",
                        column: x => x.cost_plan_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "cost_plan",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_cost_plan_line_plot_id",
                        column: x => x.plot_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "plot",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_cost_plan_line_template_item_id",
                        column: x => x.template_item_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_process_item",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_cost_plan_production_group_id",
                schema: "nong_nghiep",
                table: "cost_plan",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_cost_plan_season_id",
                schema: "nong_nghiep",
                table: "cost_plan",
                column: "season_id");

            migrationBuilder.CreateIndex(
                name: "ix_cost_plan_tenant_production_group_active",
                schema: "nong_nghiep",
                table: "cost_plan",
                columns: new[] { "tenant_id", "production_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_cost_plan_tenant_season_active",
                schema: "nong_nghiep",
                table: "cost_plan",
                columns: new[] { "tenant_id", "season_id" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_cost_plan_line_cost_plan_id",
                schema: "nong_nghiep",
                table: "cost_plan_line",
                column: "cost_plan_id");

            migrationBuilder.CreateIndex(
                name: "ix_cost_plan_line_plot_id",
                schema: "nong_nghiep",
                table: "cost_plan_line",
                column: "plot_id");

            migrationBuilder.CreateIndex(
                name: "ix_cost_plan_line_template_item_id",
                schema: "nong_nghiep",
                table: "cost_plan_line",
                column: "template_item_id");

            migrationBuilder.CreateIndex(
                name: "ix_cost_plan_line_tenant_cost_plan_active",
                schema: "nong_nghiep",
                table: "cost_plan_line",
                columns: new[] { "tenant_id", "cost_plan_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_production_plan_production_group_id",
                schema: "nong_nghiep",
                table: "production_plan",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_production_plan_season_id",
                schema: "nong_nghiep",
                table: "production_plan",
                column: "season_id");

            migrationBuilder.CreateIndex(
                name: "ix_production_plan_tenant_production_group_active",
                schema: "nong_nghiep",
                table: "production_plan",
                columns: new[] { "tenant_id", "production_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_production_plan_tenant_season_active",
                schema: "nong_nghiep",
                table: "production_plan",
                columns: new[] { "tenant_id", "season_id" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_season_crop_species_id",
                schema: "nong_nghiep",
                table: "season",
                column: "crop_species_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_crop_variety_id",
                schema: "nong_nghiep",
                table: "season",
                column: "crop_variety_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_disease_regulation_id",
                schema: "nong_nghiep",
                table: "season",
                column: "disease_regulation_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_main_product_id",
                schema: "nong_nghiep",
                table: "season",
                column: "main_product_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_process_id",
                schema: "nong_nghiep",
                table: "season",
                column: "process_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_production_group_id",
                schema: "nong_nghiep",
                table: "season",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_tenant_disease_regulation_active",
                schema: "nong_nghiep",
                table: "season",
                columns: new[] { "tenant_id", "disease_regulation_id" },
                filter: "disease_regulation_id IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_season_tenant_process_active",
                schema: "nong_nghiep",
                table: "season",
                columns: new[] { "tenant_id", "process_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_season_tenant_production_group_active",
                schema: "nong_nghiep",
                table: "season",
                columns: new[] { "tenant_id", "production_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_season_tenant_status_start_date_active",
                schema: "nong_nghiep",
                table: "season",
                columns: new[] { "tenant_id", "status", "start_date" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_season_tenant_production_group_name_key_active",
                schema: "nong_nghiep",
                table: "season",
                columns: new[] { "tenant_id", "production_group_id", "name_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_season_plot_household_id",
                schema: "nong_nghiep",
                table: "season_plot",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_plot_plot_id",
                schema: "nong_nghiep",
                table: "season_plot",
                column: "plot_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_plot_season_id",
                schema: "nong_nghiep",
                table: "season_plot",
                column: "season_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_plot_tenant_household_active",
                schema: "nong_nghiep",
                table: "season_plot",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_season_plot_tenant_plot_active",
                schema: "nong_nghiep",
                table: "season_plot",
                columns: new[] { "tenant_id", "plot_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_season_plot_tenant_season_plot_active",
                schema: "nong_nghiep",
                table: "season_plot",
                columns: new[] { "tenant_id", "season_id", "plot_id" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_season_task_household_id",
                schema: "nong_nghiep",
                table: "season_task",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_task_plot_id",
                schema: "nong_nghiep",
                table: "season_task",
                column: "plot_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_task_season_id",
                schema: "nong_nghiep",
                table: "season_task",
                column: "season_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_task_template_item_id",
                schema: "nong_nghiep",
                table: "season_task",
                column: "template_item_id");

            migrationBuilder.CreateIndex(
                name: "ix_season_task_tenant_household_active",
                schema: "nong_nghiep",
                table: "season_task",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_season_task_tenant_season_required_open",
                schema: "nong_nghiep",
                table: "season_task",
                columns: new[] { "tenant_id", "season_id" },
                filter: "is_required AND status <> 'COMPLETED' AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_season_task_tenant_season_plot_template_active",
                schema: "nong_nghiep",
                table: "season_task",
                columns: new[] { "tenant_id", "season_id", "plot_id", "template_item_id" },
                unique: true,
                filter: "template_item_id IS NOT NULL AND is_deleted = false");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "cost_plan_line",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "production_plan",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "season_plot",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "season_task",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "cost_plan",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "season",
                schema: "nong_nghiep");
        }
    }
}
