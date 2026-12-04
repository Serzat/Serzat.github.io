using Microsoft.EntityFrameworkCore;
using PortfolioApi.Data;
using PortfolioApi.DTOs;
using PortfolioApi.Services;
using Xunit;

namespace PortfolioApi.Tests;

public class BlogpostServiceTests
{
    [Fact]
    public async Task CreateBlogpost_SlaatBlogpostOp()
    {
        // NIEUW: Arrange - Maak een InMemory-database aan.
        var options = new DbContextOptionsBuilder<PortfolioDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        using var db = new PortfolioDbContext(options);

        var service = new BlogpostService(db);

        // NIEUW: Maak de benodigde testgegevens aan.
        var request = new CreateBlogpostRequest
        {
            Titel = "Testblogpost",
            Inhoud = "Dit is een testblogpost.",
            Publicatiedatum = DateTime.Now
        };

        // NIEUW: Act - Roep de servicemethode aan.
        var resultaat = await service.CreateAsync(request);

        // NIEUW: Assert - Controleer het resultaat.
        Assert.Equal("Testblogpost", resultaat.Titel);
        Assert.Equal(1, await db.Blogposts.CountAsync());
    }
}