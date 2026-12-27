using Dto;

namespace Business.Abstract;

public interface IUyduService
{
    Task<List<double[]>?> SiniriHazirla(UyduSorgusu istek, string eposta);
}
