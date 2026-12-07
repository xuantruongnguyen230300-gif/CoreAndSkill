using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CoreAndSkill.Modules.NongNghiep.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class ThemCotTepDinhKem : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<List<Guid>>(
                name: "attachment_file_ids",
                schema: "nong_nghiep",
                table: "stocktake",
                type: "uuid[]",
                nullable: false,
                defaultValueSql: "'{}'::uuid[]");

            migrationBuilder.AddColumn<List<Guid>>(
                name: "attachment_file_ids",
                schema: "nong_nghiep",
                table: "stock_document",
                type: "uuid[]",
                nullable: false,
                defaultValueSql: "'{}'::uuid[]");

            migrationBuilder.AddColumn<List<Guid>>(
                name: "attachment_file_ids",
                schema: "nong_nghiep",
                table: "purchase_order",
                type: "uuid[]",
                nullable: false,
                defaultValueSql: "'{}'::uuid[]");

            migrationBuilder.AddColumn<List<Guid>>(
                name: "attachment_file_ids",
                schema: "nong_nghiep",
                table: "opening_balance",
                type: "uuid[]",
                nullable: false,
                defaultValueSql: "'{}'::uuid[]");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "attachment_file_ids",
                schema: "nong_nghiep",
                table: "stocktake");

            migrationBuilder.DropColumn(
                name: "attachment_file_ids",
                schema: "nong_nghiep",
                table: "stock_document");

            migrationBuilder.DropColumn(
                name: "attachment_file_ids",
                schema: "nong_nghiep",
                table: "purchase_order");

            migrationBuilder.DropColumn(
                name: "attachment_file_ids",
                schema: "nong_nghiep",
                table: "opening_balance");
        }
    }
}
