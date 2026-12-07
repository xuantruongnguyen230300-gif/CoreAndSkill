using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangToChucSanXuat : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "production_group",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    field = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    standard = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    crop_species_id = table.Column<Guid>(type: "uuid", nullable: false),
                    main_product_id = table.Column<Guid>(type: "uuid", nullable: false),
                    planting_area_code = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    is_public = table.Column<bool>(type: "boolean", nullable: false),
                    longitude = table.Column<decimal>(type: "numeric(9,6)", precision: 9, scale: 6, nullable: false),
                    latitude = table.Column<decimal>(type: "numeric(9,6)", precision: 9, scale: 6, nullable: false),
                    address_detail = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    province_code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    province_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    ward_code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    ward_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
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
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_production_group", x => x.id);
                    table.CheckConstraint("ck_production_group_field", "field IN ('CROP')");
                    table.CheckConstraint("ck_production_group_latitude", "latitude BETWEEN -90 AND 90");
                    table.CheckConstraint("ck_production_group_longitude", "longitude BETWEEN -180 AND 180");
                    table.CheckConstraint("ck_production_group_standard", "standard IN ('VIETGAP', 'GLOBALGAP', 'LOCALGAP', 'TCVN_11041', 'ND_109_2018', 'EU_ORGANIC', 'USDA_ORGANIC', 'JAS_ORGANIC', 'CANADA_ORGANIC_COR', 'PGS_VIETNAM', 'HACCP', 'ISO_22000', 'FSSC_22000', 'BRCGS', 'ASC', 'MSC', 'RAINFOREST_ALLIANCE', 'FAIRTRADE', 'GRASP', 'ISO_22005', 'ISO_14064', 'HALAL')");
                    table.ForeignKey(
                        name: "fk_production_group_crop_species_id",
                        column: x => x.crop_species_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "crop_species",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_production_group_main_product_id",
                        column: x => x.main_product_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "agri_product",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "household",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    phone = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    email = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    gender = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: true),
                    date_of_birth = table.Column<DateOnly>(type: "date", nullable: true),
                    id_number = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: true),
                    id_issue_place = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    id_issue_date = table.Column<DateOnly>(type: "date", nullable: true),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: true),
                    user_id = table.Column<Guid>(type: "uuid", nullable: true),
                    address_detail = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    province_code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    province_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    ward_code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    ward_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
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
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_household", x => x.id);
                    table.CheckConstraint("ck_household_gender", "gender IS NULL OR gender IN ('MALE', 'FEMALE')");
                    table.CheckConstraint("ck_household_phone", "phone IS NULL OR phone ~ '^0[0-9]{9}$'");
                    table.ForeignKey(
                        name: "fk_household_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "management_board_member",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    production_group_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    role_type = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    role_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_management_board_member", x => x.id);
                    table.ForeignKey(
                        name: "fk_management_board_member_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "fk_management_board_member_production_group_id",
                        column: x => x.production_group_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "production_group",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "plot",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    household_id = table.Column<Guid>(type: "uuid", nullable: false),
                    code = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false, collation: "core.vi_vn"),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    area_ha = table.Column<decimal>(type: "numeric(12,4)", precision: 12, scale: 4, nullable: false),
                    production_area_ha = table.Column<decimal>(type: "numeric(12,4)", precision: 12, scale: 4, nullable: true),
                    production_capacity = table.Column<decimal>(type: "numeric(8,2)", precision: 8, scale: 2, nullable: true),
                    land_tenure = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    lease_expires_on = table.Column<DateOnly>(type: "date", nullable: true),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    address_detail = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: true),
                    province_code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    province_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    ward_code = table.Column<string>(type: "character varying(10)", maxLength: 10, nullable: false),
                    ward_name = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_plot", x => x.id);
                    table.CheckConstraint("ck_plot_area", "area_ha > 0");
                    table.CheckConstraint("ck_plot_production_area", "production_area_ha IS NULL OR (production_area_ha > 0 AND production_area_ha <= area_ha)");
                    table.CheckConstraint("ck_plot_production_capacity", "production_capacity IS NULL OR production_capacity >= 0");
                    table.ForeignKey(
                        name: "fk_plot_household_id",
                        column: x => x.household_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "household",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_household_production_group_id",
                schema: "nong_nghiep",
                table: "household",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_household_tenant_production_group_active",
                schema: "nong_nghiep",
                table: "household",
                columns: new[] { "tenant_id", "production_group_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_household_tenant_code_active",
                schema: "nong_nghiep",
                table: "household",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_household_tenant_user_active",
                schema: "nong_nghiep",
                table: "household",
                columns: new[] { "tenant_id", "user_id" },
                unique: true,
                filter: "user_id IS NOT NULL AND is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_management_board_member_household_id",
                schema: "nong_nghiep",
                table: "management_board_member",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_management_board_member_production_group_id",
                schema: "nong_nghiep",
                table: "management_board_member",
                column: "production_group_id");

            migrationBuilder.CreateIndex(
                name: "ix_management_board_member_tenant_household_active",
                schema: "nong_nghiep",
                table: "management_board_member",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_management_board_member_tenant_group_household_active",
                schema: "nong_nghiep",
                table: "management_board_member",
                columns: new[] { "tenant_id", "production_group_id", "household_id" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_plot_household_id",
                schema: "nong_nghiep",
                table: "plot",
                column: "household_id");

            migrationBuilder.CreateIndex(
                name: "ix_plot_tenant_household_active",
                schema: "nong_nghiep",
                table: "plot",
                columns: new[] { "tenant_id", "household_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_plot_tenant_code_active",
                schema: "nong_nghiep",
                table: "plot",
                columns: new[] { "tenant_id", "code" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_production_group_crop_species_id",
                schema: "nong_nghiep",
                table: "production_group",
                column: "crop_species_id");

            migrationBuilder.CreateIndex(
                name: "ix_production_group_main_product_id",
                schema: "nong_nghiep",
                table: "production_group",
                column: "main_product_id");

            migrationBuilder.CreateIndex(
                name: "ix_production_group_tenant_crop_species_active",
                schema: "nong_nghiep",
                table: "production_group",
                columns: new[] { "tenant_id", "crop_species_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ix_production_group_tenant_main_product_active",
                schema: "nong_nghiep",
                table: "production_group",
                columns: new[] { "tenant_id", "main_product_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_production_group_tenant_code_active",
                schema: "nong_nghiep",
                table: "production_group",
                columns: new[] { "tenant_id", "code_key" },
                unique: true,
                filter: "is_deleted = false");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "management_board_member",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "plot",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "household",
                schema: "nong_nghiep");

            migrationBuilder.DropTable(
                name: "production_group",
                schema: "nong_nghiep");
        }
    }
}
