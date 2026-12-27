namespace Entity;

public sealed class DefterKaydi : BaseEntity
{
    public int ParselId { get; set; }
    public DateOnly Tarih { get; set; }
    public string Tur { get; set; } = string.Empty;
    public string Kategori { get; set; } = string.Empty;
    public decimal Miktar { get; set; }
    public string Birim { get; set; } = string.Empty;
    public decimal? BirimFiyati { get; set; }
    public string? Not { get; set; }
}
