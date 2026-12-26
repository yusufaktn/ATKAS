namespace Dto;

public record TarimHaberi(string Baslik, string Kaynak, string Url, DateTimeOffset Tarih);
public record HaberAkisi(TarimHaberi[] Haberler, DateTimeOffset? SonBasari, bool Kesinti);
public record HaberBulteni(HaberAkisi Turkiye, HaberAkisi Dunya);
