using Dto;

namespace Business.Abstract;

public interface IParselService
{
    Task<IEnumerable<ParselDto>> Listele(string? eposta);
    Task<IEnumerable<ParselDto>> TumunuListele();
    Task<ParselDto> Kaydet(ParselDto istek, string eposta, bool adminMi);
    Task<UretimTakvimiDto> TakvimKaydet(int id, UretimTakvimiDto istek, string eposta);
    Task Sil(int id, string eposta, bool adminMi);
}
