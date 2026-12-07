using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangQuyTrinhVaQuyDinhDichBenh : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "disease_regulation",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    name_key = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    field = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    crop_species_id = table.Column<Guid>(type: "uuid", nullable: false),
                    disease_id = table.Column<Guid>(type: "uuid", nullable: true),
                    standard = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: true),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: false),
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
                    table.PrimaryKey("pk_disease_regulation", x => x.id);
                    table.CheckConstraint("ck_disease_regulation_field", "field IN ('CROP')");
                    table.CheckConstraint("ck_disease_regulation_standard", "standard IS NULL OR standard IN ('VIETGAP', 'GLOBALGAP', 'LOCALGAP', 'TCVN_11041', 'ND_109_2018', 'EU_ORGANIC', 'USDA_ORGANIC', 'JAS_ORGANIC', 'CANADA_ORGANIC_COR', 'PGS_VIETNAM', 'HACCP', 'ISO_22000', 'FSSC_22000', 'BRCGS', 'ASC', 'MSC', 'RAINFOREST_ALLIANCE', 'FAIRTRADE', 'GRASP', 'ISO_22005', 'ISO_14064', 'HALAL')");
                    table.ForeignKey(
                        name: "fk_disease_regulation_crop_species_id",
                        column: x => x.crop_species_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_species",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_disease_regulation_disease_id",
                        column: x => x.disease_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "disease",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "production_process",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    name_key = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    status = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    published_version_no = table.Column<int>(type: "integer", nullable: false),
                    has_unpublished_changes = table.Column<bool>(type: "boolean", nullable: false),
                    field = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    crop_species_id = table.Column<Guid>(type: "uuid", nullable: false),
                    crop_variety_id = table.Column<Guid>(type: "uuid", nullable: true),
                    standard = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    province_codes = table.Column<List<string>>(type: "text[]", nullable: false),
                    expected_yield = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: true),
                    yield_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    base_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    structure_levels = table.Column<int>(type: "integer", nullable: false),
                    total_days = table.Column<int>(type: "integer", nullable: false),
                    require_task_approval = table.Column<bool>(type: "boolean", nullable: false),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_production_process", x => x.id);
                    table.CheckConstraint("ck_production_process_base_unit", "base_unit IN ('cay', 'cong', 'goc', 'ha', 'm2')");
                    table.CheckConstraint("ck_production_process_expected_yield", "expected_yield IS NULL OR expected_yield >= 0");
                    table.CheckConstraint("ck_production_process_field", "field IN ('CROP')");
                    table.CheckConstraint("ck_production_process_province_codes", "cardinality(province_codes) >= 1");
                    table.CheckConstraint("ck_production_process_published_version_no", "published_version_no >= 0");
                    table.CheckConstraint("ck_production_process_standard", "standard IN ('VIETGAP', 'GLOBALGAP', 'LOCALGAP', 'TCVN_11041', 'ND_109_2018', 'EU_ORGANIC', 'USDA_ORGANIC', 'JAS_ORGANIC', 'CANADA_ORGANIC_COR', 'PGS_VIETNAM', 'HACCP', 'ISO_22000', 'FSSC_22000', 'BRCGS', 'ASC', 'MSC', 'RAINFOREST_ALLIANCE', 'FAIRTRADE', 'GRASP', 'ISO_22005', 'ISO_14064', 'HALAL')");
                    table.CheckConstraint("ck_production_process_status", "status IN ('DRAFT', 'ACTIVE', 'INACTIVE')");
                    table.CheckConstraint("ck_production_process_structure_levels", "structure_levels BETWEEN 1 AND 3");
                    table.CheckConstraint("ck_production_process_total_days", "total_days >= 0");
                    table.CheckConstraint("ck_production_process_yield_unit", "(expected_yield IS NULL) = (yield_unit IS NULL)");
                    table.ForeignKey(
                        name: "fk_production_process_crop_species_id",
                        column: x => x.crop_species_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_species",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_production_process_crop_variety_id",
                        column: x => x.crop_variety_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_variety",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "production_process_item",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    process_id = table.Column<Guid>(type: "uuid", nullable: false),
                    version_no = table.Column<int>(type: "integer", nullable: false),
                    parent_id = table.Column<Guid>(type: "uuid", nullable: true),
                    kind = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    instruction = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    is_required = table.Column<bool>(type: "boolean", nullable: false),
                    needs_technical_check = table.Column<bool>(type: "boolean", nullable: false),
                    needs_approval = table.Column<bool>(type: "boolean", nullable: false),
                    is_recurring = table.Column<bool>(type: "boolean", nullable: false),
                    start_day = table.Column<int>(type: "integer", nullable: true),
                    end_day = table.Column<int>(type: "integer", nullable: true),
                    labor_cost_type = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    labor_norm = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: true),
                    materials = table.Column<string>(type: "jsonb", nullable: false, defaultValueSql: "'[]'::jsonb"),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_production_process_item", x => x.id);
                    table.CheckConstraint("ck_production_process_item_days", "(start_day IS NULL OR start_day >= 1) AND (end_day IS NULL OR end_day >= 1) AND (start_day IS NULL OR end_day IS NULL OR end_day >= start_day)");
                    table.CheckConstraint("ck_production_process_item_kind", "kind IN ('STAGE', 'STEP', 'TASK')");
                    table.CheckConstraint("ck_production_process_item_labor_norm", "labor_norm IS NULL OR labor_norm >= 0");
                    table.CheckConstraint("ck_production_process_item_sort_order", "sort_order >= 1");
                    table.CheckConstraint("ck_production_process_item_version_no", "version_no >= 0");
                    table.ForeignKey(
                        name: "fk_production_process_item_parent_id",
                        column: x => x.parent_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_process_item",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_production_process_item_process_id",
                        column: x => x.process_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_process",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "production_process_version",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    process_id = table.Column<Guid>(type: "uuid", nullable: false),
                    version_no = table.Column<int>(type: "integer", nullable: false),
                    field = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    crop_species_id = table.Column<Guid>(type: "uuid", nullable: false),
                    crop_variety_id = table.Column<Guid>(type: "uuid", nullable: true),
                    standard = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    province_codes = table.Column<List<string>>(type: "text[]", nullable: false),
                    expected_yield = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: true),
                    yield_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    base_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    structure_levels = table.Column<int>(type: "integer", nullable: false),
                    total_days = table.Column<int>(type: "integer", nullable: false),
                    require_task_approval = table.Column<bool>(type: "boolean", nullable: false),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_production_process_version", x => x.id);
                    table.CheckConstraint("ck_production_process_version_province_codes", "cardinality(province_codes) >= 1");
                    table.CheckConstraint("ck_production_process_version_structure_levels", "structure_levels BETWEEN 1 AND 3");
                    table.CheckConstraint("ck_production_process_version_version_no", "version_no >= 1");
                    table.ForeignKey(
                        name: "fk_production_process_version_process_id",
                        column: x => x.process_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_process",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_disease_regulation_crop_species_id",
                schema: "nong_nghiep",
                table: "disease_regulation",
                column: "crop_species_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_regulation_disease_id",
                schema: "nong_nghiep",
                table: "disease_regulation",
                column: "disease_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_regulation_tenant_crop_species_active",
                schema: "nong_nghiep",
                table: "disease_regulation",
                columns: new[] { "tenant_id", "crop_species_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_disease_regulation_tenant_disease_active",
                schema: "nong_nghiep",
                table: "disease_regulation",
                columns: new[] { "tenant_id", "disease_id" },
                filter: "disease_id IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_disease_regulation_tenant_name_key_active",
                schema: "nong_nghiep",
                table: "disease_regulation",
                columns: new[] { "tenant_id", "name_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_production_process_crop_species_id",
                schema: "nong_nghiep",
                table: "production_process",
                column: "crop_species_id");

            migrationBuilder.CreateIndex(
                name: "ix_production_process_crop_variety_id",
                schema: "nong_nghiep",
                table: "production_process",
                column: "crop_variety_id");

            migrationBuilder.CreateIndex(
                name: "ix_production_process_tenant_crop_species_active",
                schema: "nong_nghiep",
                table: "production_process",
                columns: new[] { "tenant_id", "crop_species_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_production_process_tenant_crop_variety_active",
                schema: "nong_nghiep",
                table: "production_process",
                columns: new[] { "tenant_id", "crop_variety_id" },
                filter: "crop_variety_id IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_production_process_tenant_status_active",
                schema: "nong_nghiep",
                table: "production_process",
                columns: new[] { "tenant_id", "status" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_production_process_tenant_name_key_active",
                schema: "nong_nghiep",
                table: "production_process",
                columns: new[] { "tenant_id", "name_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_production_process_item_parent_id",
                schema: "nong_nghiep",
                table: "production_process_item",
                column: "parent_id");

            migrationBuilder.CreateIndex(
                name: "ix_production_process_item_process_id",
                schema: "nong_nghiep",
                table: "production_process_item",
                column: "process_id");

            migrationBuilder.CreateIndex(
                name: "ix_production_process_item_tenant_parent_active",
                schema: "nong_nghiep",
                table: "production_process_item",
                columns: new[] { "tenant_id", "parent_id" },
                filter: "parent_id IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_production_process_item_tenant_process_version_active",
                schema: "nong_nghiep",
                table: "production_process_item",
                columns: new[] { "tenant_id", "process_id", "version_no" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_production_process_version_process_id",
                schema: "nong_nghiep",
                table: "production_process_version",
                column: "process_id");

            migrationBuilder.CreateIndex(
                name: "ux_production_process_version_tenant_process_no_active",
                schema: "nong_nghiep",
                table: "production_process_version",
                columns: new[] { "tenant_id", "process_id", "version_no" },
                unique: true,
                filter: "is_deleted = false");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "disease_regulation",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "production_process_item",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "production_process_version",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "production_process",
                schema: "nong_nghiep");
        }
    }
}
