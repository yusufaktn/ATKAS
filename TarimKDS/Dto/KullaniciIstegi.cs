using System.ComponentModel.DataAnnotations;

namespace Dto;

public sealed class KullaniciIstegi
{
    [Required, StringLength(120, MinimumLength = 2)]
    public string AdSoyad { get; init; } = "";

    [Required, EmailAddress, StringLength(160)]
    public string Eposta { get; init; } = "";

    [Required]
    public string Rol { get; init; } = "";

    [Required, StringLength(128, MinimumLength = 8, ErrorMessage = "Şifre 8 ile 128 karakter arasında olmalıdır.")]
    public string Sifre { get; init; } = "";
}
