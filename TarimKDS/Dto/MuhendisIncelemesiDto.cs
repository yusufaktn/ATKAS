namespace Dto;

public record MuhendisIncelemesiDto(int ParselId, string MuhendisAdSoyad, string MuhendisEposta,
    string Durum, string? OncelikliUrun, string GorusNotu, DateOnly GuncellemeTarihi);
