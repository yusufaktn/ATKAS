namespace Entity;

public class MuhendisIncelemesi
{
    public int ParselId { get; set; }
    public string MuhendisAdSoyad { get; set; } = "";
    public string MuhendisEposta { get; set; } = "";
    public string Durum { get; set; } = "";
    public string? OncelikliUrun { get; set; }
    public string GorusNotu { get; set; } = "";
    public DateOnly GuncellemeTarihi { get; set; }
}
