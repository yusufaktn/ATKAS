using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Entity
{
    public enum UygunlukDuzeyi
    {
        EksikVeri = 0, // Toprak analizi eksikse kesin sonuç üretilmez
        Dusuk = 1,
        Orta = 2,
        Yuksek = 3
    }
    public class UygunlukDegerlendirmesi : BaseEntity
    {
        public int ParselId { get; set; }
        public Parsel Parsel { get; set; } = null!;

        public int UrunKriteriId { get; set; }
        public UrunKriteri UrunKriteri { get; set; } = null!;

        public int? IklimKaydiId { get; set; }
        public IklimKaydi? IklimKaydi { get; set; }

        public UygunlukDuzeyi UygunlukDurumu { get; set; }
        public int UygunlukSkoru { get; set; } // 0 - 100 arası kural puanı

        // Algoritmanın ürettiği açıklanabilir gerekçeler listesi (JSON dizisi olarak)
        // Örn: ["pH değeri (6.5) şeftali için ideal aralıktadır.", "Toprak tekstürü (Tınlı) uygundur."]
        [Column(TypeName = "jsonb")]
        public string GerekcelerJson { get; set; } = "[]";

        // Eksik veri varsa uyarı mesajı
        [MaxLength(500)]
        public string? EksikVeriUyarisi { get; set; }
    }
}
