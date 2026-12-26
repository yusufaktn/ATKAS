namespace Entity;

public class Kullanici
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string? FirebaseUid { get; set; }
    public string AdSoyad { get; set; } = "";
    public string Eposta { get; set; } = "";
    public string? FirmaAdi { get; set; }
    public string? Telefon { get; set; }
    public bool MuhendisTalebi { get; set; }
    public string? FotoUrl { get; set; }
    public string Rol { get; set; } = "ciftci";
    public bool Aktif { get; set; } = true;
    public DateOnly? SonGirisTarihi { get; set; }
}
