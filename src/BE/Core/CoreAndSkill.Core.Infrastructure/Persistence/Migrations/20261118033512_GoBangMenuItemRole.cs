using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Core.Infrastructure.Persistence.Migrations
{
    // Migration SCHEMA — gỡ bảng core.menu_item_role: không đường nào ghi nó, và một đường hiện menu theo vai trò nằm ngoài bảng quyền
    // là đường người dùng không nhìn thấy (docs/adr/0159-quyen-theo-man-hinh-va-thao-tac-tren-danh-muc-co-san-trang-chi-tiet-vai-tro-thay-ma-tran-form-nguoi-dung-mang-vai-tro-van-hanh-toan-quyen-moi-don-vi.md
    // quyết định 8, 9). Chạy SAU migration dữ liệu DichQuyenSangManHinhVaThaoTac. Rút lui: Down() tạo lại bảng rỗng.
    /// <inheritdoc />
    public partial class GoBangMenuItemRole : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "menu_item_role",
                schema: "core");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "menu_item_role",
                schema: "core",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    menu_item_id = table.Column<Guid>(type: "uuid", nullable: false),
                    role_id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_menu_item_role", x => x.id);
                    table.ForeignKey(
                        name: "fk_menu_item_role_menu_item_id",
                        column: x => x.menu_item_id,
                        principalSchema: "core",
                        principalTable: "menu_item",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_menu_item_role_role_id",
                        column: x => x.role_id,
                        principalSchema: "core",
                        principalTable: "app_role",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "fk_menu_item_role_tenant_id",
                        column: x => x.tenant_id,
                        principalSchema: "core",
                        principalTable: "tenant",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_menu_item_role_menu_item_id",
                schema: "core",
                table: "menu_item_role",
                column: "menu_item_id");

            migrationBuilder.CreateIndex(
                name: "ix_menu_item_role_role_id",
                schema: "core",
                table: "menu_item_role",
                column: "role_id");

            migrationBuilder.CreateIndex(
                name: "ix_menu_item_role_tenant_role_id",
                schema: "core",
                table: "menu_item_role",
                columns: new[] { "tenant_id", "role_id" });

            migrationBuilder.CreateIndex(
                name: "ux_menu_item_role_tenant_item_role_active",
                schema: "core",
                table: "menu_item_role",
                columns: new[] { "tenant_id", "menu_item_id", "role_id" },
                unique: true,
                filter: "is_deleted = false");
        }
    }
}
