using Dto;

namespace Business.Abstract;

public interface IDefterService
{
    Task<DefterOzeti> Listele(int parselId, int yil, string? eposta, bool admin);
    Task<DefterSatiri> Ekle(int parselId, int yil, string? eposta, bool admin, DefterIstegi istek);
    Task Sil(int parselId, int yil, string? eposta, bool admin, int id);
}
