using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangKhoanPhaiThu : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "receivable",
                schema: "trung_tam",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    enrollment_id = table.Column<Guid>(type: "uuid", nullable: false),
                    billing_month = table.Column<DateOnly>(type: "date", nullable: false),
                    amount = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    reference_code = table.Column<string>(type: "character varying(30)", maxLength: 30, nullable: false),
                    note = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_receivable", x => x.id);
                    table.CheckConstraint("ck_receivable_amount", "amount >= 0");
                    table.CheckConstraint("ck_receivable_month_first_day", "EXTRACT(DAY FROM billing_month) = 1");
                    table.ForeignKey(
                        name: "fk_receivable_enrollment_id",
                        column: x => x.enrollment_id,
                        principalSchema: "trung_tam",
                        principalTable: "enrollment",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_receivable_enrollment_id",
                schema: "trung_tam",
                table: "receivable",
                column: "enrollment_id");

            migrationBuilder.CreateIndex(
                name: "ix_receivable_tenant_month",
                schema: "trung_tam",
                table: "receivable",
                columns: new[] { "tenant_id", "billing_month" });

            migrationBuilder.CreateIndex(
                name: "ux_receivable_tenant_enrollment_month_active",
                schema: "trung_tam",
                table: "receivable",
                columns: new[] { "tenant_id", "enrollment_id", "billing_month" },
                unique: true,
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_receivable_tenant_reference_code",
                schema: "trung_tam",
                table: "receivable",
                columns: new[] { "tenant_id", "reference_code" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "receivable",
                schema: "trung_tam");
        }
    }
}
