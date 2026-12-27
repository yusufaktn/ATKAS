using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

namespace Data.Migrations;

public partial class TarlaDefteri : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "DefterKayitlari",
            columns: table => new
            {
                Id = table.Column<int>(nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                ParselId = table.Column<int>(nullable: false),
                Tarih = table.Column<DateOnly>(type: "date", nullable: false),
                Tur = table.Column<string>(type: "text", nullable: false),
                Kategori = table.Column<string>(type: "text", nullable: false),
                Miktar = table.Column<decimal>(type: "numeric(12,3)", precision: 12, scale: 3, nullable: false),
                Birim = table.Column<string>(type: "text", nullable: false),
                BirimFiyati = table.Column<decimal>(type: "numeric(11,2)", precision: 11, scale: 2, nullable: true),
                Not = table.Column<string>(type: "text", nullable: true),
                CreatedDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                UpdateDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_DefterKayitlari", x => x.Id);
                table.ForeignKey("FK_DefterKayitlari_Parseller_ParselId",
                    x => x.ParselId, "Parseller", "Id", onDelete: ReferentialAction.Restrict);
            });
        migrationBuilder.CreateIndex("IX_DefterKayitlari_ParselId_Tarih", "DefterKayitlari",
            new[] { "ParselId", "Tarih" });
    }

    protected override void Down(MigrationBuilder migrationBuilder) =>
        migrationBuilder.DropTable("DefterKayitlari");
}
