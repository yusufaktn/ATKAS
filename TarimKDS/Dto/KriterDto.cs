namespace Dto;

public record KriterNotlari(string IdealPhMetni, string ToprakOnerisi, string IklimOzeti);
public record KriterDto(string UrunAdi, string Kategori, double PhIdealMin, double PhIdealMax,
    double PhToleransMin, double PhToleransMax, double MinOrganikMadde, double IdealOrganikMadde,
    string[] IdealTopraklar, string[] UygunTopraklar, double SicaklikIdealMin, double SicaklikIdealMax,
    double YagisIdealMin, double YagisIdealMax, string DonHassasiyeti, KriterNotlari Notlar);
