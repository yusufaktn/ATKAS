using Dto;

namespace Business.Abstract;

public interface IKullaniciService
{
    Task<KullaniciDto> Oturum(string uid, string eposta, string? adSoyad, string? fotoUrl);
    Task<IEnumerable<KullaniciDto>> Listele();
    Task Kaydol(KayitIstegi istek);
    Task<KullaniciDto> Ekle(KullaniciIstegi istek);
    Task<KullaniciDto> Rol(string id, RolIstegi istek);
    Task<KullaniciDto> Durum(string id, DurumIstegi istek);
}
