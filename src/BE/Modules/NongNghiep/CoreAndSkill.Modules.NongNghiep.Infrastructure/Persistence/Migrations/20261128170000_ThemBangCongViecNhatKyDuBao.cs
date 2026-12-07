using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangCongViecNhatKyDuBao : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_season_task_status",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.AddColumn<DateOnly>(
                name: "actual_date",
                schema: "nong_nghiep",
                table: "season_task",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "approved_at",
                schema: "nong_nghiep",
                table: "season_task",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "approved_by",
                schema: "nong_nghiep",
                table: "season_task",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "labor_cost_type",
                schema: "nong_nghiep",
                table: "season_task",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<decimal>(
                name: "labor_norm",
                schema: "nong_nghiep",
                table: "season_task",
                type: "numeric(12,2)",
                precision: 12,
                scale: 2,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "materials",
                schema: "nong_nghiep",
                table: "season_task",
                type: "jsonb",
                nullable: false,
                defaultValueSql: "'[]'::jsonb");

            migrationBuilder.AddColumn<string>(
                name: "reason",
                schema: "nong_nghiep",
                table: "season_task",
                type: "character varying(30)",
                maxLength: 30,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "report_note",
                schema: "nong_nghiep",
                table: "season_task",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "reported_at",
                schema: "nong_nghiep",
                table: "season_task",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "reported_by",
                schema: "nong_nghiep",
                table: "season_task",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "reported_by_user_id",
                schema: "nong_nghiep",
                table: "season_task",
                type: "uuid",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "rework_reason",
                schema: "nong_nghiep",
                table: "season_task",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "source",
                schema: "nong_nghiep",
                table: "season_task",
                type: "character varying(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "PROCESS");

            migrationBuilder.AddColumn<uint>(
                name: "xmin",
                schema: "nong_nghiep",
                table: "season_task",
                type: "xid",
                rowVersion: true,
                nullable: false,
                defaultValue: 0u);

            migrationBuilder.CreateTable(
                name: "disease_diary",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    season_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    plot_id = table.Column<Guid>(type: "uuid", nullable: false),
                    disease_id = table.Column<Guid>(type: "uuid", nullable: false),
                    recorded_date = table.Column<DateOnly>(type: "date", nullable: false),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    requisition_status = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    requisition_requested_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    requisition_requested_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_disease_diary", x => x.id);
                    table.CheckConstraint("ck_disease_diary_requisition_shape", "(requisition_status = 'NONE') = (requisition_requested_at IS NULL)");
                    table.CheckConstraint("ck_disease_diary_requisition_status", "requisition_status IN ('NONE', 'PENDING', 'APPROVED', 'REJECTED')");
                    table.ForeignKey(
                        name: "fk_disease_diary_disease_id",
                        column: x => x.disease_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "disease",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_disease_diary_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_disease_diary_plot_id",
                        column: x => x.plot_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "plot",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_disease_diary_season_id",
                        column: x => x.season_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "season",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "yield_forecast_period",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    season_id = table.Column<Guid>(type: "uuid", nullable: false),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: false, collation: "core.vi_vn"),
                    period_type = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    start_date = table.Column<DateOnly>(type: "date", nullable: false),
                    end_date = table.Column<DateOnly>(type: "date", nullable: false),
                    is_closed = table.Column<bool>(type: "boolean", nullable: false),
                    closed_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_yield_forecast_period", x => x.id);
                    table.CheckConstraint("ck_yield_forecast_period_closed", "is_closed = (closed_at IS NOT NULL)");
                    table.CheckConstraint("ck_yield_forecast_period_dates", "end_date >= start_date");
                    table.CheckConstraint("ck_yield_forecast_period_type", "period_type IN ('MONTH', 'WEEK', 'QUARTER', 'CUSTOM')");
                    table.ForeignKey(
                        name: "fk_yield_forecast_period_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_yield_forecast_period_season_id",
                        column: x => x.season_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "season",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "yield_forecast_entry",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    period_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    quantity = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_yield_forecast_entry", x => x.id);
                    table.CheckConstraint("ck_yield_forecast_entry_quantity", "quantity >= 0");
                    table.ForeignKey(
                        name: "fk_yield_forecast_entry_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_yield_forecast_entry_period_id",
                        column: x => x.period_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "yield_forecast_period",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_season_task_tenant_source_status_end_active",
                schema: "nong_nghiep",
                table: "season_task",
                columns: new[] { "tenant_id", "source", "status", "planned_end_date" },
                filter: "is_deleted = false");

            migrationBuilder.AddCheckConstraint(
                name: "ck_season_task_labor_norm",
                schema: "nong_nghiep",
                table: "season_task",
                sql: "labor_norm IS NULL OR labor_norm >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "ck_season_task_reason",
                schema: "nong_nghiep",
                table: "season_task",
                sql: "reason IS NULL OR reason IN ('DISEASE_PEST', 'WEATHER', 'SCALE_UP', 'SCALE_DOWN', 'GROWTH_VARIATION', 'DRAINAGE', 'INFRASTRUCTURE', 'SANITATION', 'TECHNICAL_REQUEST', 'CATCH_UP', 'INCIDENT', 'REMEDY', 'START_DECLARATION', 'OTHER')");

            migrationBuilder.AddCheckConstraint(
                name: "ck_season_task_rework_reason",
                schema: "nong_nghiep",
                table: "season_task",
                sql: "(status = 'REWORK') = (rework_reason IS NOT NULL)");

            migrationBuilder.AddCheckConstraint(
                name: "ck_season_task_source",
                schema: "nong_nghiep",
                table: "season_task",
                sql: "source IN ('PROCESS', 'EXTRA')");

            migrationBuilder.AddCheckConstraint(
                name: "ck_season_task_source_shape",
                schema: "nong_nghiep",
                table: "season_task",
                sql: "(source = 'PROCESS') = (reason IS NULL) AND (source = 'EXTRA' OR template_item_id IS NOT NULL)");

            migrationBuilder.AddCheckConstraint(
                name: "ck_season_task_status",
                schema: "nong_nghiep",
                table: "season_task",
                sql: "status IN ('NOT_STARTED', 'PENDING_EXTRA', 'PENDING_APPROVAL', 'REWORK', 'COMPLETED')");

            migrationBuilder.CreateIndex(
                name: "ix_disease_diary_disease_id",
                schema: "nong_nghiep",
                table: "disease_diary",
                column: "disease_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_diary_household_id",
                schema: "nong_nghiep",
                table: "disease_diary",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_diary_plot_id",
                schema: "nong_nghiep",
                table: "disease_diary",
                column: "plot_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_diary_season_id",
                schema: "nong_nghiep",
                table: "disease_diary",
                column: "season_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_diary_tenant_household_active",
                schema: "nong_nghiep",
                table: "disease_diary",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_disease_diary_tenant_recorded_date_active",
                schema: "nong_nghiep",
                table: "disease_diary",
                columns: new[] { "tenant_id", "recorded_date" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_disease_diary_tenant_season_active",
                schema: "nong_nghiep",
                table: "disease_diary",
                columns: new[] { "tenant_id", "season_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_yield_forecast_entry_household_id",
                schema: "nong_nghiep",
                table: "yield_forecast_entry",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_yield_forecast_entry_period_id",
                schema: "nong_nghiep",
                table: "yield_forecast_entry",
                column: "period_id");

            migrationBuilder.CreateIndex(
                name: "ix_yield_forecast_entry_tenant_household_active",
                schema: "nong_nghiep",
                table: "yield_forecast_entry",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_yield_forecast_entry_tenant_period_household_active",
                schema: "nong_nghiep",
                table: "yield_forecast_entry",
                columns: new[] { "tenant_id", "period_id", "household_id" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_yield_forecast_period_production_group_id",
                schema: "nong_nghiep",
                table: "yield_forecast_period",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_yield_forecast_period_season_id",
                schema: "nong_nghiep",
                table: "yield_forecast_period",
                column: "season_id");

            migrationBuilder.CreateIndex(
                name: "ix_yield_forecast_period_tenant_group_active",
                schema: "nong_nghiep",
                table: "yield_forecast_period",
                columns: new[] { "tenant_id", "production_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_yield_forecast_period_tenant_season_active",
                schema: "nong_nghiep",
                table: "yield_forecast_period",
                columns: new[] { "tenant_id", "season_id", "start_date" },
                filter: "is_deleted = false");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "disease_diary",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "yield_forecast_entry",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "yield_forecast_period",
                schema: "nong_nghiep");

            migrationBuilder.DropIndex(
                name: "ix_season_task_tenant_source_status_end_active",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropCheckConstraint(
                name: "ck_season_task_labor_norm",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropCheckConstraint(
                name: "ck_season_task_reason",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropCheckConstraint(
                name: "ck_season_task_rework_reason",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropCheckConstraint(
                name: "ck_season_task_source",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropCheckConstraint(
                name: "ck_season_task_source_shape",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropCheckConstraint(
                name: "ck_season_task_status",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "actual_date",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "approved_at",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "approved_by",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "labor_cost_type",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "labor_norm",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "materials",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "reason",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "report_note",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "reported_at",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "reported_by",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "reported_by_user_id",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "rework_reason",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "source",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.DropColumn(
                name: "xmin",
                schema: "nong_nghiep",
                table: "season_task");

            migrationBuilder.AddCheckConstraint(
                name: "ck_season_task_status",
                schema: "nong_nghiep",
                table: "season_task",
                sql: "status IN ('NOT_STARTED', 'PENDING_APPROVAL', 'REWORK', 'COMPLETED')");
        }
    }
}
