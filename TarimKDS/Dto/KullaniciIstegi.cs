using System.ComponentModel.DataAnnotations;

namespace Dto;

public record KullaniciIstegi([Required, StringLength(120, MinimumLength = 2)] string AdSoyad,
    [Required, EmailAddress, StringLength(160)] string Eposta, [Required] string Rol);
