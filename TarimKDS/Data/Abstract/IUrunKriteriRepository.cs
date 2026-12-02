using Entity;

namespace Data.Abstract;

public interface IUrunKriteriRepository
{
    Task<List<UrunKriteri>> Listele();
    Task<UrunKriteri?> Bul(string urunAdi);
    Task Kaydet();
}
