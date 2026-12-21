namespace Dto;

public record UrunSonucu(string UrunAdi, string Kategori, string TasfiyeDurumu, int IleSkoru,
    List<string> Gerekceler, string? EksikVeriUyarisi = null);
