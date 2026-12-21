using Entity;

namespace Data.Abstract;

public interface IParselRepository
{
    Task<List<Parsel>> GorunurListe(string? eposta);
    Task<List<Parsel>> TumunuListele();
    Task<Parsel?> DetayBul(int id);
    ValueTask<Parsel?> Bul(int id);
    void Ekle(Parsel parsel);
    Task<bool> DefterKaydiVar(int parselId);
    void Sil(Parsel parsel);
    Task Kaydet();
}
