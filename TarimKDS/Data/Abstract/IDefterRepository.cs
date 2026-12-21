using Entity;

namespace Data.Abstract;

public interface IDefterRepository
{
    Task<List<DefterKaydi>> Listele(int parselId, int yil);
    Task Ekle(DefterKaydi kayit);
    Task<bool> KayitVar(int parselId);
    Task<bool> Sil(int parselId, int yil, int id);
}
