using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Entity
{
    public class IklimKaydi : BaseEntity
    {
        public int ParselId { get; set; }
        public Parsel Parsel { get; set; } = null!;

        public int BaslangicYili { get; set; } // Örn: 2021
        public int BitisYili { get; set; }     // Örn: 2025

        public double YillikOrtalamaSicaklik { get; set; } // °C
        public double MinimumSicaklikOrtalamasi { get; set; } // Don riski analizi için (°C)
        public double MaksimumSicaklikOrtalamasi { get; set; } // °C
        public double YillikToplamYagisMm { get; set; } // mm

        // Open-Meteo'dan dönen ham özet veriyi saklamak istersek
        public string VeriKaynagi { get; set; } = "Open-Meteo Historical API";
    }
}
