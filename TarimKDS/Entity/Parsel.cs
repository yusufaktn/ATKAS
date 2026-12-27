using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Entity
{
    public class Parsel:BaseEntity
    {
        [Required]
        [MaxLength(150)]
        public string ParselAdi { get; set; }=string.Empty;

        public string? KoyMahalle { get; set; }

        public double MerkezEnlem { get; set; }
        public double MerkezBoylam { get; set; }

        [Column(TypeName = "jsonb")]
        public string PoligonKoordidantJson { get; set; } = "[]";
        public double? AlanDekar { get; set; }
        [ConcurrencyCheck, Column(TypeName = "jsonb")]
        public string? TakvimJson { get; set; }
        public bool OrnekMi { get; set; }
        public string? SahipEposta { get; set; }
        public MuhendisIncelemesi? MuhendisIncelemesi { get; set; }

        public ICollection<ToprakAnalizi> ToprakAnalizleri { get; set; } = new List<ToprakAnalizi>();
        public ICollection<IklimKaydi> IklimKayitlari { get; set; } = new List<IklimKaydi>();
        public ICollection<UygunlukDegerlendirmesi> UygunlukDegerlendirmeleri { get; set; } = new List<UygunlukDegerlendirmesi>();

    }
}
