// NIEUW: Nodig voor de validatie van invoergegevens.
using System.ComponentModel.DataAnnotations;

namespace PortfolioApi.DTOs;

public class UpdateBlogpostRequest
{
    // NIEUW: De titel is verplicht en mag maximaal 150 tekens bevatten.
    [Required]
    [StringLength(150, MinimumLength = 2)]
    public string Titel { get; set; } = string.Empty;

    // NIEUW: De inhoud van de blogpost is verplicht.
    [Required]
    public string Inhoud { get; set; } = string.Empty;

    public DateTime Publicatiedatum { get; set; }
}