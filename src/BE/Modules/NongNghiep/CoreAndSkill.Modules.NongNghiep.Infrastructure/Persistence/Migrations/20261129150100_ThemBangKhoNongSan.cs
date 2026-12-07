using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemBangKhoNongSan : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_stock_document_business_type",
                schema: "nong_nghiep",
                table: "stock_document");

            migrationBuilder.DropCheckConstraint(
                name: "ck_stock_document_origin_type",
                schema: "nong_nghiep",
                table: "stock_document");

            migrationBuilder.AddColumn<bool>(
                name: "track_by_grade",
                schema: "nong_nghiep",
                table: "warehouse_config",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "use_group_warehouse",
                schema: "nong_nghiep",
                table: "warehouse_config",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "reject_reason",
                schema: "nong_nghiep",
                table: "stock_document",
                type: "character varying(500)",
                maxLength: 500,
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "rejected_at",
                schema: "nong_nghiep",
                table: "stock_document",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "rejected_by",
                schema: "nong_nghiep",
                table: "stock_document",
                type: "character varying(100)",
                maxLength: 100,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "source_party",
                schema: "nong_nghiep",
                table: "stock_document",
                type: "character varying(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.CreateTable(
                name: "product_classification",
                schema: "nong_nghiep",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    parent_id = table.Column<Guid>(type: "uuid", nullable: true),
                    name = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false, collation: "core.vi_vn"),
                    name_key = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                    sort_order = table.Column<int>(type: "integer", nullable: false),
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
                    table.PrimaryKey("pk_product_classification", x => x.id);
                    table.CheckConstraint("ck_product_classification_sort_order", "sort_order >= 0");
                    table.ForeignKey(
                        name: "fk_product_classification_parent_id",
                        column: x => x.parent_id,
                        principalSchema: "nong_nghiep",
                        principalTable: "product_classification",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.AddCheckConstraint(
                name: "ck_stock_document_business_type",
                schema: "nong_nghiep",
                table: "stock_document",
                sql: "business_type IN ('REINSTATE', 'OTHER_IN', 'FROM_SUPPLIER', 'FROM_GROUP', 'TRANSFER_IN', 'STOCKTAKE_IN', 'YEAR_CLOSE_IN', 'OPENING', 'PURCHASE_IN', 'HARVEST_IN', 'TO_GROUP', 'DISPOSAL', 'RETURN', 'TO_HOUSEHOLD', 'TRANSFER_OUT', 'STOCKTAKE_OUT', 'YEAR_CLOSE_OUT', 'RETURN_TO_SUPPLIER', 'USE_UP', 'OTHER_OUT', 'PURCHASE_OUT', 'TO_DNLK', 'TRANSFER')");

            migrationBuilder.AddCheckConstraint(
                name: "ck_stock_document_origin_type",
                schema: "nong_nghiep",
                table: "stock_document",
                sql: "origin_type IS NULL OR origin_type IN ('STOCKTAKE', 'REQUISITION', 'OPENING_BALANCE', 'YEAR_CLOSE', 'PURCHASE_ORDER')");

            migrationBuilder.AddCheckConstraint(
                name: "ck_stock_document_source_party",
                schema: "nong_nghiep",
                table: "stock_document",
                sql: "source_party IS NULL OR source_party IN ('AGENT', 'LINKED_HOUSEHOLD', 'EXTERNAL_SUPPLIER')");

            migrationBuilder.CreateIndex(
                name: "ix_product_classification_parent_id",
                schema: "nong_nghiep",
                table: "product_classification",
                column: "parent_id");

            migrationBuilder.CreateIndex(
                name: "ix_product_classification_tenant_parent_active",
                schema: "nong_nghiep",
                table: "product_classification",
                columns: new[] { "tenant_id", "parent_id" },
                filter: "is_deleted = false");

            migrationBuilder.CreateIndex(
                name: "ux_product_classification_tenant_parent_name_active",
                schema: "nong_nghiep",
                table: "product_classification",
                columns: new[] { "tenant_id", "parent_id", "name_key" },
                unique: true,
                filter: "is_deleted = false")
                .Annotation("Npgsql:NullsDistinct", false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "product_classification",
                schema: "nong_nghiep");

            migrationBuilder.DropCheckConstraint(
                name: "ck_stock_document_business_type",
                schema: "nong_nghiep",
                table: "stock_document");

            migrationBuilder.DropCheckConstraint(
                name: "ck_stock_document_origin_type",
                schema: "nong_nghiep",
                table: "stock_document");

            migrationBuilder.DropCheckConstraint(
                name: "ck_stock_document_source_party",
                schema: "nong_nghiep",
                table: "stock_document");

            migrationBuilder.DropColumn(
                name: "track_by_grade",
                schema: "nong_nghiep",
                table: "warehouse_config");

            migrationBuilder.DropColumn(
                name: "use_group_warehouse",
                schema: "nong_nghiep",
                table: "warehouse_config");

            migrationBuilder.DropColumn(
                name: "reject_reason",
                schema: "nong_nghiep",
                table: "stock_document");

            migrationBuilder.DropColumn(
                name: "rejected_at",
                schema: "nong_nghiep",
                table: "stock_document");

            migrationBuilder.DropColumn(
                name: "rejected_by",
                schema: "nong_nghiep",
                table: "stock_document");

            migrationBuilder.DropColumn(
                name: "source_party",
                schema: "nong_nghiep",
                table: "stock_document");

            migrationBuilder.AddCheckConstraint(
                name: "ck_stock_document_business_type",
                schema: "nong_nghiep",
                table: "stock_document",
                sql: "business_type IN ('REINSTATE', 'OTHER_IN', 'FROM_SUPPLIER', 'FROM_GROUP', 'TRANSFER_IN', 'STOCKTAKE_IN', 'YEAR_CLOSE_IN', 'OPENING', 'TO_GROUP', 'DISPOSAL', 'RETURN', 'TO_HOUSEHOLD', 'TRANSFER_OUT', 'STOCKTAKE_OUT', 'YEAR_CLOSE_OUT', 'RETURN_TO_SUPPLIER', 'USE_UP', 'OTHER_OUT', 'TRANSFER')");

            migrationBuilder.AddCheckConstraint(
                name: "ck_stock_document_origin_type",
                schema: "nong_nghiep",
                table: "stock_document",
                sql: "origin_type IS NULL OR origin_type IN ('STOCKTAKE', 'REQUISITION', 'OPENING_BALANCE', 'YEAR_CLOSE')");
        }
    }
}
