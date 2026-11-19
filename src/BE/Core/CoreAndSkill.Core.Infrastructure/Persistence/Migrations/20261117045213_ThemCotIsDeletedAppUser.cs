using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Core.Infrastructure.Persistence.Migrations
{
    // Xoá mềm tài khoản — ADR-0154 quyết định 2, 6. NOT NULL kèm DEFAULT hằng: PostgreSQL 11 trở lên không viết lại bảng, dòng đã
    // có nhận false. Bộ lọc SoftDeleteKey trên AppUser (CoreQueryFilters) đọc cột này ở MỌI truy vấn app_user — mã mới chạy trên
    // database chưa áp script 0011 hỏng ở cả đăng nhập; phép kiểm khởi động (script-runbook.md §5.1) từ chối khởi động trước đó.
    /// <inheritdoc />
    public partial class ThemCotIsDeletedAppUser : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "is_deleted",
                schema: "core",
                table: "app_user",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "is_deleted",
                schema: "core",
                table: "app_user");
        }
    }
}
