using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangDanhMucVatTu : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "active_ingredient",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    material_group = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: true),
                    material_class = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: true),
                    control_status = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    citation = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    library_key = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_active_ingredient", x => x.id);
                    table.CheckConstraint("ck_active_ingredient_control_status", "control_status IS NULL OR control_status IN ('BANNED', 'RESTRICTED')");
                    table.CheckConstraint("ck_active_ingredient_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_active_ingredient_material_class", "material_class IS NULL OR (material_group = 'PESTICIDE' AND material_class IN ('INSECTICIDE', 'FUNGICIDE', 'HERBICIDE', 'RODENTICIDE', 'GROWTH_REGULATOR', 'INSECT_ATTRACTANT', 'MOLLUSCICIDE', 'ADJUVANT', 'TERMITICIDE', 'FOREST_PRODUCT_PRESERVATIVE', 'WAREHOUSE_FUMIGANT', 'POST_HARVEST_PRESERVATIVE', 'SEED_TREATMENT')) OR (material_group = 'FERTILIZER' AND material_class IN ('INORGANIC', 'ORGANIC', 'BIOLOGICAL', 'MICROBIAL', 'FOLIAR'))");
                    table.CheckConstraint("ck_active_ingredient_material_group", "material_group IS NULL OR material_group IN ('PESTICIDE', 'FERTILIZER')");
                    table.CheckConstraint("ck_active_ingredient_source", "source IN ('ENTERPRISE', 'INHERITED')");
                });

            migrationBuilder.CreateTable(
                name: "equipment",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    equipment_class = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    library_key = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_equipment", x => x.id);
                    table.CheckConstraint("ck_equipment_equipment_class", "equipment_class IN ('EQUIPMENT_TOOL')");
                    table.CheckConstraint("ck_equipment_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_equipment_source", "source IN ('ENTERPRISE', 'INHERITED')");
                    table.CheckConstraint("ck_equipment_unit", "unit IN ('yen', 'ta', 'kg', 'tan', 'ml', 'lit', 'm3', 'bao', 'thung', 'chai', 'lo', 'ong')");
                });

            migrationBuilder.CreateTable(
                name: "input_supplier",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    address = table.Column<string>(type: "character varying(300)", maxLength: 300, nullable: true),
                    phone = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    tax_code = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    library_key = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_input_supplier", x => x.id);
                    table.CheckConstraint("ck_input_supplier_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_input_supplier_phone", "phone IS NULL OR phone ~ '^[0-9+ ]+$'");
                    table.CheckConstraint("ck_input_supplier_source", "source IN ('ENTERPRISE', 'INHERITED')");
                });

            migrationBuilder.CreateTable(
                name: "fertilizer",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    @class = table.Column<string>(name: "class", type: "character varying(60)", maxLength: 60, nullable: false),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    dosage_form = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    color = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    distribution_form = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    origin_country = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    supplier_id = table.Column<Guid>(type: "uuid", nullable: true),
                    citation = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    library_key = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_fertilizer", x => x.id);
                    table.CheckConstraint("ck_fertilizer_class", "class IN ('INORGANIC', 'ORGANIC', 'BIOLOGICAL', 'MICROBIAL', 'FOLIAR')");
                    table.CheckConstraint("ck_fertilizer_distribution_form", "distribution_form IN ('PUBLISHED', 'INTERNAL')");
                    table.CheckConstraint("ck_fertilizer_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_fertilizer_source", "source IN ('ENTERPRISE', 'INHERITED')");
                    table.CheckConstraint("ck_fertilizer_unit", "unit IN ('yen', 'ta', 'ml', 'lit', 'm3', 'kg', 'tan')");
                    table.ForeignKey(
                        name: "fk_fertilizer_supplier_id",
                        column: x => x.supplier_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "input_supplier",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "pesticide",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    @class = table.Column<string>(name: "class", type: "character varying(60)", maxLength: 60, nullable: false),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    dosage_form = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    package_form = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    distribution_form = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    origin_country = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    supplier_id = table.Column<Guid>(type: "uuid", nullable: true),
                    citation = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false, collation: "core.vi_vn"),
                    code_key = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    library_key = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_pesticide", x => x.id);
                    table.CheckConstraint("ck_pesticide_class", "class IN ('INSECTICIDE', 'FUNGICIDE', 'HERBICIDE', 'RODENTICIDE', 'GROWTH_REGULATOR', 'INSECT_ATTRACTANT', 'MOLLUSCICIDE', 'ADJUVANT', 'TERMITICIDE', 'FOREST_PRODUCT_PRESERVATIVE', 'WAREHOUSE_FUMIGANT', 'POST_HARVEST_PRESERVATIVE', 'SEED_TREATMENT')");
                    table.CheckConstraint("ck_pesticide_distribution_form", "distribution_form IN ('PUBLISHED', 'INTERNAL')");
                    table.CheckConstraint("ck_pesticide_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_pesticide_package_form", "package_form IS NULL OR package_form IN ('bao', 'thung', 'chai', 'lo', 'ong')");
                    table.CheckConstraint("ck_pesticide_source", "source IN ('ENTERPRISE', 'INHERITED')");
                    table.CheckConstraint("ck_pesticide_unit", "unit IN ('yen', 'ta', 'ml', 'lit', 'm3', 'kg', 'tan')");
                    table.ForeignKey(
                        name: "fk_pesticide_supplier_id",
                        column: x => x.supplier_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "input_supplier",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "fertilizer_ingredient",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    fertilizer_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    active_ingredient_id = table.Column<Guid>(type: "uuid", nullable: false),
                    content = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: true),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    is_main = table.Column<bool>(type: "boolean", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_fertilizer_ingredient", x => x.id);
                    table.CheckConstraint("ck_fertilizer_ingredient_content", "content IS NULL OR content >= 0");
                    table.CheckConstraint("ck_fertilizer_ingredient_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_fertilizer_ingredient_active_ingredient_id",
                        column: x => x.active_ingredient_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "active_ingredient",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_fertilizer_ingredient_fertilizer_id",
                        column: x => x.fertilizer_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "fertilizer",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "pesticide_ingredient",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    pesticide_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    active_ingredient_id = table.Column<Guid>(type: "uuid", nullable: false),
                    content = table.Column<decimal>(type: "numeric(18,4)", precision: 18, scale: 4, nullable: true),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    is_main = table.Column<bool>(type: "boolean", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_pesticide_ingredient", x => x.id);
                    table.CheckConstraint("ck_pesticide_ingredient_content", "content IS NULL OR content >= 0");
                    table.CheckConstraint("ck_pesticide_ingredient_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_pesticide_ingredient_active_ingredient_id",
                        column: x => x.active_ingredient_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "active_ingredient",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_pesticide_ingredient_pesticide_id",
                        column: x => x.pesticide_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "pesticide",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "pesticide_target",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    pesticide_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    crop_group_id = table.Column<Guid>(type: "uuid", nullable: true),
                    crop_species_id = table.Column<Guid>(type: "uuid", nullable: true),
                    disease_id = table.Column<Guid>(type: "uuid", nullable: false),
                    pre_harvest_days = table.Column<int>(type: "integer", nullable: true),
                    reentry_days = table.Column<int>(type: "integer", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_pesticide_target", x => x.id);
                    table.CheckConstraint("ck_pesticide_target_pre_harvest_days", "pre_harvest_days IS NULL OR pre_harvest_days >= 0");
                    table.CheckConstraint("ck_pesticide_target_reentry_days", "reentry_days IS NULL OR reentry_days >= 0");
                    table.CheckConstraint("ck_pesticide_target_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_pesticide_target_crop_group_id",
                        column: x => x.crop_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_pesticide_target_crop_species_id",
                        column: x => x.crop_species_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_species",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_pesticide_target_pesticide_id",
                        column: x => x.pesticide_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "pesticide",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ux_active_ingredient_tenant_code_active",
                schema: "nong_nghiep",
                table: "active_ingredient",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_active_ingredient_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "active_ingredient",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_equipment_tenant_code_active",
                schema: "nong_nghiep",
                table: "equipment",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_equipment_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "equipment",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_fertilizer_supplier_id",
                schema: "nong_nghiep",
                table: "fertilizer",
                column: "supplier_id");

            migrationBuilder.CreateIndex(
                name: "ix_fertilizer_tenant_supplier_active",
                schema: "nong_nghiep",
                table: "fertilizer",
                columns: new[] { "tenant_id", "supplier_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_fertilizer_tenant_code_active",
                schema: "nong_nghiep",
                table: "fertilizer",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_fertilizer_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "fertilizer",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_fertilizer_ingredient_active_ingredient_id",
                schema: "nong_nghiep",
                table: "fertilizer_ingredient",
                column: "active_ingredient_id");

            migrationBuilder.CreateIndex(
                name: "ix_fertilizer_ingredient_fertilizer_id",
                schema: "nong_nghiep",
                table: "fertilizer_ingredient",
                column: "fertilizer_id");

            migrationBuilder.CreateIndex(
                name: "ix_fertilizer_ingredient_tenant_active_ingredient_active",
                schema: "nong_nghiep",
                table: "fertilizer_ingredient",
                columns: new[] { "tenant_id", "active_ingredient_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_fertilizer_ingredient_tenant_fertilizer_active",
                schema: "nong_nghiep",
                table: "fertilizer_ingredient",
                columns: new[] { "tenant_id", "fertilizer_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_input_supplier_tenant_code_active",
                schema: "nong_nghiep",
                table: "input_supplier",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_input_supplier_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "input_supplier",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_supplier_id",
                schema: "nong_nghiep",
                table: "pesticide",
                column: "supplier_id");

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_tenant_supplier_active",
                schema: "nong_nghiep",
                table: "pesticide",
                columns: new[] { "tenant_id", "supplier_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_pesticide_tenant_code_active",
                schema: "nong_nghiep",
                table: "pesticide",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_pesticide_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "pesticide",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_ingredient_active_ingredient_id",
                schema: "nong_nghiep",
                table: "pesticide_ingredient",
                column: "active_ingredient_id");

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_ingredient_pesticide_id",
                schema: "nong_nghiep",
                table: "pesticide_ingredient",
                column: "pesticide_id");

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_ingredient_tenant_active_ingredient_active",
                schema: "nong_nghiep",
                table: "pesticide_ingredient",
                columns: new[] { "tenant_id", "active_ingredient_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_ingredient_tenant_pesticide_active",
                schema: "nong_nghiep",
                table: "pesticide_ingredient",
                columns: new[] { "tenant_id", "pesticide_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_target_crop_group_id",
                schema: "nong_nghiep",
                table: "pesticide_target",
                column: "crop_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_target_crop_species_id",
                schema: "nong_nghiep",
                table: "pesticide_target",
                column: "crop_species_id");

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_target_pesticide_id",
                schema: "nong_nghiep",
                table: "pesticide_target",
                column: "pesticide_id");

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_target_tenant_pesticide_active",
                schema: "nong_nghiep",
                table: "pesticide_target",
                columns: new[] { "tenant_id", "pesticide_id" },
                filter: "is_deleted = false");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "equipment",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "fertilizer_ingredient",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "pesticide_ingredient",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "pesticide_target",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "fertilizer",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "active_ingredient",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "pesticide",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "input_supplier",
                schema: "nong_nghiep");
        }
    }
}
