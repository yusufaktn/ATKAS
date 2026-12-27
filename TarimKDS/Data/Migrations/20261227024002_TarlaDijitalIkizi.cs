using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Data.Migrations
{
    /// <inheritdoc />
    public partial class TarlaDijitalIkizi : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<double>(
                name: "BeklenenVerim",
                table: "ToprakAnalizi",
                type: "double precision",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "BitkiSagligi",
                table: "ToprakAnalizi",
                type: "character varying(12)",
                maxLength: 12,
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "EkimTarihi",
                table: "ToprakAnalizi",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<DateOnly>(
                name: "GozlemTarihi",
                table: "ToprakAnalizi",
                type: "date",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "HastalikRiski",
                table: "ToprakAnalizi",
                type: "character varying(8)",
                maxLength: 8,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "UretimAmaci",
                table: "ToprakAnalizi",
                type: "character varying(8)",
                maxLength: 8,
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BeklenenVerim",
                table: "ToprakAnalizi");

            migrationBuilder.DropColumn(
                name: "BitkiSagligi",
                table: "ToprakAnalizi");

            migrationBuilder.DropColumn(
                name: "EkimTarihi",
                table: "ToprakAnalizi");

            migrationBuilder.DropColumn(
                name: "GozlemTarihi",
                table: "ToprakAnalizi");

            migrationBuilder.DropColumn(
                name: "HastalikRiski",
                table: "ToprakAnalizi");

            migrationBuilder.DropColumn(
                name: "UretimAmaci",
                table: "ToprakAnalizi");
        }
    }
}
