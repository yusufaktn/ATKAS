using Dto;

namespace Business.Abstract;

public interface IAnalizService
{
    Task<TahminSonucu> Tahmin(double? lat, double? lng, CancellationToken iptal);
    Task<Iklim> IklimGetir(double? lat, double? lng);
    Task<AnalizSonucu> Degerlendir(AnalizIstegi istek);
}
