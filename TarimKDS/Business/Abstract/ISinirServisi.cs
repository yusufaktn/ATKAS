using Dto;

namespace Business.Abstract;

public interface ISinirServisi
{
    SinirSonucu Dogrula(string? poligon);
}
