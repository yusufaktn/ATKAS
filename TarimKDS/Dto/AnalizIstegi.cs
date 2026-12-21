using System.ComponentModel.DataAnnotations;

namespace Dto;

public record AnalizIstegi([Required] ParselDto Parsel, [Required] Toprak Toprak, Iklim? Iklim);
