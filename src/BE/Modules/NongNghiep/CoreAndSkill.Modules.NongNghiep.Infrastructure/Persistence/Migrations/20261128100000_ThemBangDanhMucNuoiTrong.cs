using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangDanhMucNuoiTrong : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "nong_nghiep");

            migrationBuilder.CreateTable(
                name: "crop_group",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    field = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    yield_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    base_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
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
                    table.PrimaryKey("pk_crop_group", x => x.id);
                    table.CheckConstraint("ck_crop_group_base_unit", "base_unit IN ('cay', 'cong', 'goc', 'ha', 'm2')");
                    table.CheckConstraint("ck_crop_group_field", "field IN ('CROP')");
                    table.CheckConstraint("ck_crop_group_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_crop_group_source", "source IN ('ENTERPRISE', 'INHERITED')");
                    table.CheckConstraint("ck_crop_group_yield_unit", "yield_unit IN ('kg', 'ta', 'tan', 'yen')");
                });

            migrationBuilder.CreateTable(
                name: "crop_species",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    crop_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    scientific_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    yield_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    base_unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    growth_days = table.Column<int>(type: "integer", nullable: true),
                    harvest_days = table.Column<int>(type: "integer", nullable: true),
                    rest_days = table.Column<int>(type: "integer", nullable: true),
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
                    table.PrimaryKey("pk_crop_species", x => x.id);
                    table.CheckConstraint("ck_crop_species_base_unit", "base_unit IN ('cay', 'cong', 'goc', 'ha', 'm2')");
                    table.CheckConstraint("ck_crop_species_growth_days", "growth_days IS NULL OR growth_days >= 0");
                    table.CheckConstraint("ck_crop_species_harvest_days", "harvest_days IS NULL OR harvest_days >= 0");
                    table.CheckConstraint("ck_crop_species_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_crop_species_rest_days", "rest_days IS NULL OR rest_days >= 0");
                    table.CheckConstraint("ck_crop_species_source", "source IN ('ENTERPRISE', 'INHERITED')");
                    table.CheckConstraint("ck_crop_species_yield_unit", "yield_unit IN ('kg', 'ta', 'tan', 'yen')");
                    table.ForeignKey(
                        name: "fk_crop_species_crop_group_id",
                        column: x => x.crop_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "agri_product",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    crop_species_id = table.Column<Guid>(type: "uuid", nullable: false),
                    unit = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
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
                    table.PrimaryKey("pk_agri_product", x => x.id);
                    table.CheckConstraint("ck_agri_product_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_agri_product_source", "source IN ('ENTERPRISE', 'INHERITED')");
                    table.CheckConstraint("ck_agri_product_unit", "unit IN ('kg', 'ta', 'tan', 'yen')");
                    table.ForeignKey(
                        name: "fk_agri_product_crop_species_id",
                        column: x => x.crop_species_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_species",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "crop_species_stage",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    crop_species_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    description = table.Column<string>(type: "character varying(1000)", maxLength: 1000, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_crop_species_stage", x => x.id);
                    table.CheckConstraint("ck_crop_species_stage_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_crop_species_stage_crop_species_id",
                        column: x => x.crop_species_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_species",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "crop_variety",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    crop_species_id = table.Column<Guid>(type: "uuid", nullable: false),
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
                    table.PrimaryKey("pk_crop_variety", x => x.id);
                    table.CheckConstraint("ck_crop_variety_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_crop_variety_source", "source IN ('ENTERPRISE', 'INHERITED')");
                    table.CheckConstraint("ck_crop_variety_unit", "unit IN ('kg', 'ta', 'tan', 'yen')");
                    table.ForeignKey(
                        name: "fk_crop_variety_crop_species_id",
                        column: x => x.crop_species_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_species",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_agri_product_crop_species_id",
                schema: "nong_nghiep",
                table: "agri_product",
                column: "crop_species_id");

            migrationBuilder.CreateIndex(
                name: "ix_agri_product_tenant_crop_species_active",
                schema: "nong_nghiep",
                table: "agri_product",
                columns: new[] { "tenant_id", "crop_species_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_agri_product_tenant_code_active",
                schema: "nong_nghiep",
                table: "agri_product",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_agri_product_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "agri_product",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_crop_group_tenant_code_active",
                schema: "nong_nghiep",
                table: "crop_group",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_crop_group_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "crop_group",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_crop_species_crop_group_id",
                schema: "nong_nghiep",
                table: "crop_species",
                column: "crop_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_crop_species_tenant_crop_group_active",
                schema: "nong_nghiep",
                table: "crop_species",
                columns: new[] { "tenant_id", "crop_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_crop_species_tenant_code_active",
                schema: "nong_nghiep",
                table: "crop_species",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_crop_species_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "crop_species",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_crop_species_stage_crop_species_id",
                schema: "nong_nghiep",
                table: "crop_species_stage",
                column: "crop_species_id");

            migrationBuilder.CreateIndex(
                name: "ix_crop_species_stage_tenant_crop_species_active",
                schema: "nong_nghiep",
                table: "crop_species_stage",
                columns: new[] { "tenant_id", "crop_species_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_crop_variety_crop_species_id",
                schema: "nong_nghiep",
                table: "crop_variety",
                column: "crop_species_id");

            migrationBuilder.CreateIndex(
                name: "ix_crop_variety_tenant_crop_species_active",
                schema: "nong_nghiep",
                table: "crop_variety",
                columns: new[] { "tenant_id", "crop_species_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_crop_variety_tenant_code_active",
                schema: "nong_nghiep",
                table: "crop_variety",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_crop_variety_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "crop_variety",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "agri_product",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "crop_species_stage",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "crop_variety",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "crop_species",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "crop_group",
                schema: "nong_nghiep");
        }
    }
}
