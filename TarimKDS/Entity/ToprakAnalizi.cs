using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Entity
{
    public class ToprakAnalizi:BaseEntity
    {
        public int ParselId { get; set; }
        public Parsel Parsel { get; set; } = null!;

        public  DateTime? AnalizTarihi { get; set; }
        public double? PhDegeri { get; set; } // Örn: 6.8
        public double? OrganikMaddeYuzdesi { get; set; } // Örn: 2.1 (%)
        public bool TahlilYok { get; set; }

        [MaxLength(50)]
        public string? ToprakTeksturu { get; set; } // Örn: "Tınlı", "Killi-Tınlı", "Kumlu"

        // İleride eklenebilecek opsiyonel rapor verileri
        public double? KirecYuzdesi { get; set; }
        public double? EcDegeri { get; set; }
        public string? EcYontemi { get; set; }
        public string? EkiliUrun { get; set; }
        public int? EkiliYil { get; set; }
        [MaxLength(10)]
        public string? AraziKullanimi { get; set; }
        [MaxLength(7)]
        public string? EkimDonemi { get; set; }
        [MaxLength(8)]
        public string? UretimAmaci { get; set; }
        public DateOnly? EkimTarihi { get; set; }
        public double? BeklenenVerim { get; set; }
        [MaxLength(12)]
        public string? BitkiSagligi { get; set; }
        [MaxLength(8)]
        public string? HastalikRiski { get; set; }
        public DateOnly? GozlemTarihi { get; set; }
        public bool? Sulanabilir { get; set; }
        [MaxLength(100)]
        public string? OncekiUrun { get; set; }
        public double? Tuzluluk { get; set; }

        [MaxLength(500)]
        public string? Notlar { get; set; }
    }
}
