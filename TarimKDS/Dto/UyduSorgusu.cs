namespace Dto;

public record UyduSorgusu(int? Id, string Sensor, DateOnly Start, DateOnly End, bool Onay);
