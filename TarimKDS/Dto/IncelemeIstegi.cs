using System.ComponentModel.DataAnnotations;

namespace Dto;

public record IncelemeIstegi([Range(1, int.MaxValue)] int ParselId, [Required] string Durum,
    [StringLength(100)] string? OncelikliUrun,
    [Required, StringLength(1000)] string GorusNotu);
