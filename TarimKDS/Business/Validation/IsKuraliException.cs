namespace Business.Validation;

public enum IsKuraliHatasi { GecersizIstek, Bulunamadi, Yetkisiz, Cakisma, HizmetKullanilamiyor }

public sealed class IsKuraliException(IsKuraliHatasi hata, string? mesaj = null) : Exception(mesaj)
{
    public IsKuraliHatasi Hata { get; } = hata;
}
