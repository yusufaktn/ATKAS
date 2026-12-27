using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Kriterler",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    UrunAdi = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Kategori = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: false),
                    MinIdealPh = table.Column<double>(type: "double precision", nullable: false),
                    MaxIdealPh = table.Column<double>(type: "double precision", nullable: false),
                    MinToleransPh = table.Column<double>(type: "double precision", nullable: false),
                    MaxToleransPh = table.Column<double>(type: "double precision", nullable: false),
                    MinIdealSicaklik = table.Column<double>(type: "double precision", nullable: false),
                    MaxIdealSicaklik = table.Column<double>(type: "double precision", nullable: false),
                    KritikDonSicakligi = table.Column<double>(type: "double precision", nullable: false),
                    MinYagisMm = table.Column<double>(type: "double precision", nullable: false),
                    MaxYagisMm = table.Column<double>(type: "double precision", nullable: false),
                    MinOrganikMadde = table.Column<double>(type: "double precision", nullable: false),
                    IdealOrganikMadde = table.Column<double>(type: "double precision", nullable: false),
                    IdealTopraklar = table.Column<string[]>(type: "text[]", nullable: false),
                    UygunTopraklar = table.Column<string[]>(type: "text[]", nullable: false),
                    DonHassasiyeti = table.Column<string>(type: "text", nullable: false),
                    NotlarJson = table.Column<string>(type: "jsonb", nullable: false),
                    UygunToprakTeksturleri = table.Column<string>(type: "character varying(250)", maxLength: 250, nullable: false),
                    KaynakReferans = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: false),
                    CreatedDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdateDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Kriterler", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Kullanicilar",
                columns: table => new
                {
                    Id = table.Column<string>(type: "text", nullable: false),
                    FirebaseUid = table.Column<string>(type: "text", nullable: true),
                    AdSoyad = table.Column<string>(type: "text", nullable: false),
                    Eposta = table.Column<string>(type: "text", nullable: false),
                    FotoUrl = table.Column<string>(type: "text", nullable: true),
                    Rol = table.Column<string>(type: "text", nullable: false),
                    Aktif = table.Column<bool>(type: "boolean", nullable: false),
                    SonGirisTarihi = table.Column<DateOnly>(type: "date", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Kullanicilar", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Parseller",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ParselAdi = table.Column<string>(type: "character varying(150)", maxLength: 150, nullable: false),
                    KoyMahalle = table.Column<string>(type: "text", nullable: true),
                    MerkezEnlem = table.Column<double>(type: "double precision", nullable: false),
                    MerkezBoylam = table.Column<double>(type: "double precision", nullable: false),
                    PoligonKoordidantJson = table.Column<string>(type: "jsonb", nullable: false),
                    AlanDekar = table.Column<double>(type: "double precision", nullable: true),
                    OrnekMi = table.Column<bool>(type: "boolean", nullable: false),
                    SahipEposta = table.Column<string>(type: "text", nullable: true),
                    CreatedDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdateDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Parseller", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "IklimKaydi",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ParselId = table.Column<int>(type: "integer", nullable: false),
                    BaslangicYili = table.Column<int>(type: "integer", nullable: false),
                    BitisYili = table.Column<int>(type: "integer", nullable: false),
                    YillikOrtalamaSicaklik = table.Column<double>(type: "double precision", nullable: false),
                    MinimumSicaklikOrtalamasi = table.Column<double>(type: "double precision", nullable: false),
                    MaksimumSicaklikOrtalamasi = table.Column<double>(type: "double precision", nullable: false),
                    YillikToplamYagisMm = table.Column<double>(type: "double precision", nullable: false),
                    VeriKaynagi = table.Column<string>(type: "text", nullable: false),
                    CreatedDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdateDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_IklimKaydi", x => x.Id);
                    table.ForeignKey(
                        name: "FK_IklimKaydi_Parseller_ParselId",
                        column: x => x.ParselId,
                        principalTable: "Parseller",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "MuhendisIncelemesi",
                columns: table => new
                {
                    ParselId = table.Column<int>(type: "integer", nullable: false),
                    MuhendisAdSoyad = table.Column<string>(type: "text", nullable: false),
                    MuhendisEposta = table.Column<string>(type: "text", nullable: false),
                    Durum = table.Column<string>(type: "text", nullable: false),
                    OncelikliUrun = table.Column<string>(type: "text", nullable: true),
                    GorusNotu = table.Column<string>(type: "text", nullable: false),
                    GuncellemeTarihi = table.Column<DateOnly>(type: "date", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_MuhendisIncelemesi", x => x.ParselId);
                    table.ForeignKey(
                        name: "FK_MuhendisIncelemesi_Parseller_ParselId",
                        column: x => x.ParselId,
                        principalTable: "Parseller",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "ToprakAnalizi",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ParselId = table.Column<int>(type: "integer", nullable: false),
                    AnalizTarihi = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    PhDegeri = table.Column<double>(type: "double precision", nullable: true),
                    OrganikMaddeYuzdesi = table.Column<double>(type: "double precision", nullable: true),
                    TahlilYok = table.Column<bool>(type: "boolean", nullable: false),
                    ToprakTeksturu = table.Column<string>(type: "character varying(50)", maxLength: 50, nullable: true),
                    KirecYuzdesi = table.Column<double>(type: "double precision", nullable: true),
                    Tuzluluk = table.Column<double>(type: "double precision", nullable: true),
                    Notlar = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    CreatedDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdateDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ToprakAnalizi", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ToprakAnalizi_Parseller_ParselId",
                        column: x => x.ParselId,
                        principalTable: "Parseller",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "UygunlukDegerlendirmesi",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ParselId = table.Column<int>(type: "integer", nullable: false),
                    UrunKriteriId = table.Column<int>(type: "integer", nullable: false),
                    IklimKaydiId = table.Column<int>(type: "integer", nullable: true),
                    UygunlukDurumu = table.Column<int>(type: "integer", nullable: false),
                    UygunlukSkoru = table.Column<int>(type: "integer", nullable: false),
                    GerekcelerJson = table.Column<string>(type: "jsonb", nullable: false),
                    EksikVeriUyarisi = table.Column<string>(type: "character varying(500)", maxLength: 500, nullable: true),
                    CreatedDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdateDate = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_UygunlukDegerlendirmesi", x => x.Id);
                    table.ForeignKey(
                        name: "FK_UygunlukDegerlendirmesi_IklimKaydi_IklimKaydiId",
                        column: x => x.IklimKaydiId,
                        principalTable: "IklimKaydi",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_UygunlukDegerlendirmesi_Kriterler_UrunKriteriId",
                        column: x => x.UrunKriteriId,
                        principalTable: "Kriterler",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_UygunlukDegerlendirmesi_Parseller_ParselId",
                        column: x => x.ParselId,
                        principalTable: "Parseller",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_IklimKaydi_ParselId",
                table: "IklimKaydi",
                column: "ParselId");

            migrationBuilder.CreateIndex(
                name: "IX_Kriterler_UrunAdi",
                table: "Kriterler",
                column: "UrunAdi",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Kullanicilar_Eposta",
                table: "Kullanicilar",
                column: "Eposta",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Kullanicilar_FirebaseUid",
                table: "Kullanicilar",
                column: "FirebaseUid",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_ToprakAnalizi_ParselId",
                table: "ToprakAnalizi",
                column: "ParselId");

            migrationBuilder.CreateIndex(
                name: "IX_UygunlukDegerlendirmesi_IklimKaydiId",
                table: "UygunlukDegerlendirmesi",
                column: "IklimKaydiId");

            migrationBuilder.CreateIndex(
                name: "IX_UygunlukDegerlendirmesi_ParselId",
                table: "UygunlukDegerlendirmesi",
                column: "ParselId");

            migrationBuilder.CreateIndex(
                name: "IX_UygunlukDegerlendirmesi_UrunKriteriId",
                table: "UygunlukDegerlendirmesi",
                column: "UrunKriteriId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Kullanicilar");

            migrationBuilder.DropTable(
                name: "MuhendisIncelemesi");

            migrationBuilder.DropTable(
                name: "ToprakAnalizi");

            migrationBuilder.DropTable(
                name: "UygunlukDegerlendirmesi");

            migrationBuilder.DropTable(
                name: "IklimKaydi");

            migrationBuilder.DropTable(
                name: "Kriterler");

            migrationBuilder.DropTable(
                name: "Parseller");
        }
    }
}
