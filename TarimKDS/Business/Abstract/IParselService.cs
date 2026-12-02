using Dto;

namespace Business.Abstract;

public interface IParselService
{
    Task<IEnumerable<ParselDto>> Listele(string? eposta);
    Task<ParselDto> Kaydet(ParselDto istek, string eposta, bool adminMi);
    Task Sil(int id, string eposta, bool adminMi);
}
