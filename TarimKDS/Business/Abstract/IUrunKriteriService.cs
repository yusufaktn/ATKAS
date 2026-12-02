using Dto;

namespace Business.Abstract;

public interface IUrunKriteriService
{
    Task<IEnumerable<KriterDto>> Listele();
    Task<KriterDto> Duzenle(string urunAdi, KriterDegisikligi istek);
}
