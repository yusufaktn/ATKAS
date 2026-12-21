using Entity;

namespace Data.Abstract;

public interface IKullaniciRepository
{
    Task<Kullanici?> UidIleBul(string uid);
    Task<Kullanici?> BaglanmamisHesabiBul(string eposta);
    Task<Kullanici?> EpostaIleOku(string? eposta);
    Task<bool> UidBaskaHesabaBagliMi(string uid, string eposta);
    Task<List<Kullanici>> Listele();
    ValueTask<Kullanici?> Bul(string id);
    void Ekle(Kullanici kullanici);
    Task Kaydet();
}
