using System.ComponentModel.DataAnnotations;

namespace Dto;

public sealed class KayitIstegi
{
    [Required, StringLength(140, MinimumLength = 2)]
    public string FirmaAdi { get; init; } = "";

    [Required, StringLength(120, MinimumLength = 2)]
    public string AdSoyad { get; init; } = "";

    [Required, RegularExpression(@"^\+?[0-9]{10,15}$")]
    public string Telefon { get; init; } = "";

    [Required, EmailAddress, StringLength(160)]
    public string Eposta { get; init; } = "";

    [Required, StringLength(128, MinimumLength = 8)]
    public string Sifre { get; init; } = "";

    [Required, RegularExpression("^(ciftci|ziraat_muhendisi)$")]
    public string Meslek { get; init; } = "";
}
