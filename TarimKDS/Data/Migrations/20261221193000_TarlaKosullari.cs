using Microsoft.EntityFrameworkCore.Migrations;

namespace Data.Migrations;

public partial class TarlaKosullari : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.AddColumn<double>("EcDegeri", "ToprakAnalizi", type: "double precision", nullable: true);
        migrationBuilder.AddColumn<string>("EcYontemi", "ToprakAnalizi", type: "text", nullable: true);
        migrationBuilder.AddColumn<string>("EkiliUrun", "ToprakAnalizi", type: "text", nullable: true);
        migrationBuilder.AddColumn<int>("EkiliYil", "ToprakAnalizi", type: "integer", nullable: true);
        migrationBuilder.AddColumn<bool>("Sulanabilir", "ToprakAnalizi", type: "boolean", nullable: true);
        migrationBuilder.AddColumn<string>("OncekiUrun", "ToprakAnalizi", type: "character varying(100)",
            maxLength: 100, nullable: true);
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropColumn("EcDegeri", "ToprakAnalizi");
        migrationBuilder.DropColumn("EcYontemi", "ToprakAnalizi");
        migrationBuilder.DropColumn("EkiliUrun", "ToprakAnalizi");
        migrationBuilder.DropColumn("EkiliYil", "ToprakAnalizi");
        migrationBuilder.DropColumn("Sulanabilir", "ToprakAnalizi");
        migrationBuilder.DropColumn("OncekiUrun", "ToprakAnalizi");
    }
}
