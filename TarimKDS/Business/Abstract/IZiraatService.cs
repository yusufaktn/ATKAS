using Dto;

namespace Business.Abstract;

public interface IZiraatService
{
    Task<ParselDto> Incele(IncelemeIstegi istek, string eposta, string? adSoyad);
}
