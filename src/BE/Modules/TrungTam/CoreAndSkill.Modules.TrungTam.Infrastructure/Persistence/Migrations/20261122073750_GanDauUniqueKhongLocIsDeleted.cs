using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class GanDauUniqueKhongLocIsDeleted : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Dấu "unique không lọc is_deleted có chủ đích" cho phép S11-3 của database/van-hanh/nghiem-thu.sql: một COMMENT ON INDEX bắt đầu bằng
            // `nghiem-thu:unique-khong-loc-is-deleted`, rồi lý do. EF Core / Npgsql không mô tả được comment của index nên đi bằng SQL thô.
            // Index này giữ mã tham chiếu duy nhất MÃI MÃI, kể cả khoản đã xoá, để đối chiếu ngân hàng (HP-BR-10, ADR-0167).
            migrationBuilder.Sql(
                "COMMENT ON INDEX trung_tam.ux_receivable_tenant_reference_code IS " +
                "'nghiem-thu:unique-khong-loc-is-deleted - ma tham chieu duy nhat vinh vien, tinh ca khoan da xoa, de doi chieu ngan hang (HP-BR-10, ADR-0167)';");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("COMMENT ON INDEX trung_tam.ux_receivable_tenant_reference_code IS NULL;");
        }
    }
}
