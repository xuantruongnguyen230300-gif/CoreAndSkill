using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.TrungTam.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangGiaoDichThu : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "payment",
                schema: "trung_tam",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    receivable_id = table.Column<Guid>(type: "uuid", nullable: false),
                    amount = table.Column<decimal>(type: "numeric(18,0)", precision: 18, scale: 0, nullable: false),
                    paid_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    source = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    external_txn_id = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    raw_payload = table.Column<string>(type: "jsonb", nullable: true),
                    note = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    created_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    updated_by = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: true),
                    created_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    updated_at = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    is_deleted = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_payment", x => x.id);
                    table.CheckConstraint("ck_payment_adjustment_note", "source <> 'adjustment' OR note IS NOT NULL");
                    table.CheckConstraint("ck_payment_amount", "amount > 0");
                    table.CheckConstraint("ck_payment_external_has_payload", "external_txn_id IS NULL OR raw_payload IS NOT NULL");
                    table.CheckConstraint("ck_payment_source", "source IN ('cash', 'bank_transfer', 'adjustment')");
                    table.ForeignKey(
                        name: "fk_payment_receivable_id",
                        column: x => x.receivable_id,
                        principalSchema: "trung_tam",
                        principalTable: "receivable",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "ix_payment_receivable_id",
                schema: "trung_tam",
                table: "payment",
                column: "receivable_id");

            migrationBuilder.CreateIndex(
                name: "ix_payment_tenant_receivable",
                schema: "trung_tam",
                table: "payment",
                columns: new[] { "tenant_id", "receivable_id" });

            migrationBuilder.CreateIndex(
                name: "ux_payment_tenant_external_txn_id_active",
                schema: "trung_tam",
                table: "payment",
                columns: new[] { "tenant_id", "external_txn_id" },
                unique: true,
                filter: "external_txn_id IS NOT NULL AND is_deleted = false");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "payment",
                schema: "trung_tam");
        }
    }
}
