using Dto;

namespace Business.Abstract;

public interface IZiraatService
{
    Task<IEnumerable<ParselDto>> Listele();
    Task<ParselDto> Incele(IncelemeIstegi istek, string eposta, string? adSoyad);
}
