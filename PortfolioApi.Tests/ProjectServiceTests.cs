using Microsoft.EntityFrameworkCore;
using PortfolioApi.Data;
using PortfolioApi.DTOs;
using PortfolioApi.Services;

namespace PortfolioApi.Tests;

public class ProjectServiceTests
{
    [Fact]
    public async Task CreateProject_SlaatProjectOp()
    {
        // NIEUW: Arrange - Maak een InMemory-database aan.
        var options = new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        using var db = new PortfolioDbContext(options);

        var service = new ProjectService(db);

        // NIEUW: Maak de benodigde testgegevens aan.
        var request = new CreateProjectRequest
        {
            Titel = "Testproject",
            Beschrijving = "Dit is een testproject.",
            Categorie = "Software",
            GitHubUrl = "https://github.com/test",
            Datum = DateTime.Now
        };

        // NIEUW: Act - Roep de servicemethode aan.
        var resultaat = await service.CreateAsync(request);

        // NIEUW: Assert - Controleer het resultaat.
        Assert.Equal("Testproject", resultaat.Titel);
        Assert.Equal(1, await db.Projecten.CountAsync());
    }
}