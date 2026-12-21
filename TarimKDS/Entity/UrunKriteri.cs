using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Entity
{
    public class UrunKriteri:BaseEntity
    {
        [Required]
        [MaxLength(100)]
        public string UrunAdi { get; set; } = string.Empty; // Örn: "Şeftali", "Kiraz"

        [MaxLength(50)]
        public string Kategori { get; set; } = string.Empty; // Örn: "Meyve", "Sebze", "Tarla Bitkisi"

        // pH Kriterleri (İdeal ve Tolerans Aralıkları - Yüksek/Orta/Düşük ayrımı için)
        public double MinIdealPh { get; set; }
        public double MaxIdealPh { get; set; }
        public double MinToleransPh { get; set; }
        public double MaxToleransPh { get; set; }

        // Sıcaklık Kriterleri (°C)
        public double MinIdealSicaklik { get; set; }
        public double MaxIdealSicaklik { get; set; }
        public double KritikDonSicakligi { get; set; }

        // Yıllık Yağış Kriterleri (mm)
        public double MinYagisMm { get; set; }
        public double MaxYagisMm { get; set; }

        // Organik Madde (%)
        public double MinOrganikMadde { get; set; }
        public double IdealOrganikMadde { get; set; }
        public string[] IdealTopraklar { get; set; } = [];
        public string[] UygunTopraklar { get; set; } = [];
        public string DonHassasiyeti { get; set; } = "Düşük";
        public string NotlarJson { get; set; } = "{}";

        // Uygun toprak yapıları virgülle ayrılmış veya JSON olarak tutulabilir: "Tınlı,Kumlu-Tınlı"
        [Required]
        [MaxLength(250)]
        public string UygunToprakTeksturleri { get; set; } = string.Empty;

        [MaxLength(500)]
        public string KaynakReferans { get; set; } = string.Empty; // Örn: "FAO ECOCROP / Tarım Bakanlığı"
    }
}
