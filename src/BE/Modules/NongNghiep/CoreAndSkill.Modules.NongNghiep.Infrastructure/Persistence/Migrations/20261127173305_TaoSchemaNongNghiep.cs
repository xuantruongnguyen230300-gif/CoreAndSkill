using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    // Migration ĐẦU của NongNghiepDbContext — pha 0 (ADR-0176): CHỈ dựng schema `nong_nghiep`, CHƯA có bảng và CHƯA ghi khoá quyền nào.
    // Khoá quyền của module vào theo PHA (ADR-0176 quyết định 2.3): migration đầu của mỗi pha ghi khoá của mọi màn trong spec pha đó,
    // theo ngoại lệ có tên của luật E6 (docs/database/migration-policy.md §1, §4.1) — migration này KHÔNG chạm schema `core`.
    // EnsureSchema có mặt để script `--idempotent` luôn mang dòng ghi nhận migration vào nong_nghiep.__ef_migrations_history: migration
    // rỗng hoàn toàn thì EF bỏ cả khối ghi nhận, host (luật E8) sẽ từ chối khởi động vì thấy migration chưa áp.
    /// <inheritdoc />
    public partial class TaoSchemaNongNghiep : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "nong_nghiep");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {

        }
    }
}
