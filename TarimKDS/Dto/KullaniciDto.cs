namespace Dto;

public record KullaniciDto(string Id, string? FirebaseUid, string AdSoyad, string Eposta,
    string? FotoUrl, string Rol, bool Aktif, DateOnly? SonGirisTarihi);
