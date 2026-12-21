using Dto;

namespace Business.Abstract;

public interface IAnalizService
{
    Task<Iklim> IklimGetir(double? lat, double? lng);
    Task<AnalizSonucu> Degerlendir(AnalizIstegi istek);
}
