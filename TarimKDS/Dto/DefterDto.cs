namespace Dto;

public record DefterIstegi(DateOnly Tarih, string Tur, string Kategori, decimal Miktar,
    string Birim, decimal? BirimFiyati, string? Not);

public record DefterSatiri(int Id, DateOnly Tarih, string Tur, string Kategori,
    decimal Miktar, string Birim, decimal? BirimFiyati, decimal? Tutar, string? Not);

public record DefterOzeti(DefterSatiri[] Kayitlar, decimal Gelir, decimal Gider, decimal HasatKg);
