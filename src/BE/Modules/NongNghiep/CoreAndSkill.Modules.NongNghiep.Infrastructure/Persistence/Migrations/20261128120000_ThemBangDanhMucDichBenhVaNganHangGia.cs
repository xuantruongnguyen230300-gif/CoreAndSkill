using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangDanhMucDichBenhVaNganHangGia : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "disease_location",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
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
                    table.PrimaryKey("pk_disease_location", x => x.id);
                    table.CheckConstraint("ck_disease_location_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_disease_location_source", "source IN ('ENTERPRISE', 'INHERITED')");
                });

            migrationBuilder.CreateTable(
                name: "pathogen",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    scientific_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    field = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    pathogen_group = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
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
                    table.PrimaryKey("pk_pathogen", x => x.id);
                    table.CheckConstraint("ck_pathogen_field", "field IN ('CROP')");
                    table.CheckConstraint("ck_pathogen_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_pathogen_pathogen_group", "pathogen_group IN ('WEED', 'INSECT', 'RODENT_SNAIL', 'PARASITE', 'FUNGUS', 'MITE', 'BACTERIA', 'VIRUS_VIROID')");
                    table.CheckConstraint("ck_pathogen_source", "source IN ('ENTERPRISE', 'INHERITED')");
                });

            migrationBuilder.CreateTable(
                name: "price_bank_item",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    material_type = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    material_id = table.Column<Guid>(type: "uuid", nullable: false),
                    unit_price = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    note = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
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
                    table.PrimaryKey("pk_price_bank_item", x => x.id);
                    table.CheckConstraint("ck_price_bank_item_material_type", "material_type IN ('CROP_VARIETY', 'PESTICIDE', 'FERTILIZER', 'ACTIVE_INGREDIENT', 'EQUIPMENT')");
                    table.CheckConstraint("ck_price_bank_item_unit_price", "unit_price >= 0");
                });

            migrationBuilder.CreateTable(
                name: "disease",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    scientific_name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    field = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    pathogen_id = table.Column<Guid>(type: "uuid", nullable: true),
                    disease_location_id = table.Column<Guid>(type: "uuid", nullable: true),
                    legal_category = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: true),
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
                    table.PrimaryKey("pk_disease", x => x.id);
                    table.CheckConstraint("ck_disease_field", "field IN ('CROP')");
                    table.CheckConstraint("ck_disease_legal_category", "legal_category IS NULL OR legal_category IN ('BANNED_SLAUGHTER_TREATMENT', 'AQUA_SUPPORTED_DAMAGE', 'MUST_DECLARE_EPIDEMIC', 'PERIODIC_MONITORING', 'MANDATORY_VACCINATION', 'AQUA_EMERGING_WATCH', 'AQUA_MUST_DECLARE_EPIDEMIC', 'AQUA_ACTIVE_MONITORING', 'ZOONOSIS', 'QUARANTINE_PLANT_GROUP_1', 'QUARANTINE_PLANT_GROUP_2', 'RISK_ANALYSIS_IMPORT')");
                    table.CheckConstraint("ck_disease_library_key_source", "(source = 'INHERITED') = (library_key IS NOT NULL)");
                    table.CheckConstraint("ck_disease_source", "source IN ('ENTERPRISE', 'INHERITED')");
                    table.ForeignKey(
                        name: "fk_disease_disease_location_id",
                        column: x => x.disease_location_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "disease_location",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_disease_pathogen_id",
                        column: x => x.pathogen_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "pathogen",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "disease_species",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    disease_id = table.Column<Guid>(type: "uuid", nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
                    crop_species_id = table.Column<Guid>(type: "uuid", nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_disease_species", x => x.id);
                    table.CheckConstraint("ck_disease_species_sort_order", "sort_order >= 1");
                    table.ForeignKey(
                        name: "fk_disease_species_crop_species_id",
                        column: x => x.crop_species_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_species",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_disease_species_disease_id",
                        column: x => x.disease_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "disease",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_pesticide_target_disease_id",
                schema: "nong_nghiep",
                table: "pesticide_target",
                column: "disease_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_disease_location_id",
                schema: "nong_nghiep",
                table: "disease",
                column: "disease_location_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_pathogen_id",
                schema: "nong_nghiep",
                table: "disease",
                column: "pathogen_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_tenant_disease_location_active",
                schema: "nong_nghiep",
                table: "disease",
                columns: new[] { "tenant_id", "disease_location_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_disease_tenant_pathogen_active",
                schema: "nong_nghiep",
                table: "disease",
                columns: new[] { "tenant_id", "pathogen_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_disease_tenant_code_active",
                schema: "nong_nghiep",
                table: "disease",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_disease_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "disease",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_disease_location_tenant_code_active",
                schema: "nong_nghiep",
                table: "disease_location",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_disease_location_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "disease_location",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_disease_species_crop_species_id",
                schema: "nong_nghiep",
                table: "disease_species",
                column: "crop_species_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_species_disease_id",
                schema: "nong_nghiep",
                table: "disease_species",
                column: "disease_id");

            migrationBuilder.CreateIndex(
                name: "ix_disease_species_tenant_crop_species_active",
                schema: "nong_nghiep",
                table: "disease_species",
                columns: new[] { "tenant_id", "crop_species_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_disease_species_tenant_disease_active",
                schema: "nong_nghiep",
                table: "disease_species",
                columns: new[] { "tenant_id", "disease_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_pathogen_tenant_code_active",
                schema: "nong_nghiep",
                table: "pathogen",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_pathogen_tenant_library_key_active",
                schema: "nong_nghiep",
                table: "pathogen",
                columns: new[] { "tenant_id", "library_key" },
                unique: true,
                filter: "library_key IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_price_bank_item_tenant_material_active",
                schema: "nong_nghiep",
                table: "price_bank_item",
                columns: new[] { "tenant_id", "material_type", "material_id" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.AddForeignKey(
                name: "fk_pesticide_target_disease_id",
                schema: "nong_nghiep",
                table: "pesticide_target",
                column: "disease_id",
                principalSchema: "nong_nghiep",
                principalTable: "disease",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_pesticide_target_disease_id",
                schema: "nong_nghiep",
                table: "pesticide_target");

            migrationBuilder.DropTable(
                name: "disease_species",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "price_bank_item",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "disease",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "disease_location",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "pathogen",
                schema: "nong_nghiep");

            migrationBuilder.DropIndex(
                name: "ix_pesticide_target_disease_id",
                schema: "nong_nghiep",
                table: "pesticide_target");
        }
    }
}
