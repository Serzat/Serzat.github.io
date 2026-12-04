// NIEUW: Nodig voor de validatie van invoergegevens.
using System.ComponentModel.DataAnnotations;

namespace PortfolioApi.DTOs;

public class UpdateProjectRequest
{
    // NIEUW: De titel is verplicht en mag maximaal 150 tekens bevatten.
    [Required]
    [StringLength(150, MinimumLength = 2)]
    public string Titel { get; set; } = string.Empty;

    // NIEUW: De beschrijving is verplicht.
    [Required]
    public string Beschrijving { get; set; } = string.Empty;

    // NIEUW: De categorie is verplicht.
    [Required]
    public string Categorie { get; set; } = string.Empty;

    // NIEUW: Controleert of de GitHub-link een geldige URL is.
    [Required]
    [Url]
    public string GitHubUrl { get; set; } = string.Empty;

    public DateTime Datum { get; set; }
}