using System.ComponentModel.DataAnnotations;

namespace Dto;

public record KriterDegisikligi(double? PhIdealMin, double? PhIdealMax, double? MinOrganikMadde,
    double? SicaklikIdealMin, double? SicaklikIdealMax, double? YagisIdealMin, double? YagisIdealMax);
