namespace Dto;

public record AnalizSonucu(Iklim Iklim, IEnumerable<UrunSonucu> Sonuclar,
    bool EksikToprakVerisi, string? GenelUyari);
