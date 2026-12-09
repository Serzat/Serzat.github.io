
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using PortfolioApi.Data;

namespace PortfolioApi.Tests;

// Start de API met een aparte testdatabase.
public class PortfolioApiFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Test de productie-instellingen, waaronder Secure-cookies.
        builder.UseEnvironment("Production");

        // Lees de testverbinding uit de User Secrets van de API.
        var configuratie = new ConfigurationBuilder()
            .AddUserSecrets<Program>()
            .Build();

        var verbinding = configuratie
            .GetConnectionString("PortfolioDb_Test");

        // Stop als er geen testverbinding is ingesteld.
        if (string.IsNullOrWhiteSpace(verbinding))
        {
            throw new InvalidOperationException(
                "De testdatabaseverbinding ontbreekt.");
        }

        // Controleer of de juiste database wordt gebruikt.
        var databaseNaam =
            new SqlConnectionStringBuilder(verbinding).InitialCatalog;

        if (databaseNaam != "PortfolioDb_Test")
        {
            throw new InvalidOperationException(
                "Tests mogen alleen PortfolioDb_Test gebruiken.");
        }

        // Vervang de normale databaseconfiguratie.
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<
                IDbContextOptionsConfiguration<PortfolioDbContext>>();

            services.RemoveAll<
                DbContextOptions<PortfolioDbContext>>();

            // Gebruik SQL Server met de testdatabase.
            services.AddDbContext<PortfolioDbContext>(options =>
                options.UseSqlServer(verbinding));
        });
    }

    // Maak een HTTPS-testclient zonder automatisch een CSRF-token op te halen.
    public HttpClient CreateHttpsClient()
    {
        return CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
            HandleCookies = true
        });
    }

    // Haal een CSRF-token op voor een nieuwe HTTPS-testclient.
    public async Task<HttpClient> CreateClientWithCsrfAsync()
    {
        var client = CreateHttpsClient();
        try
        {
            await RefreshCsrfTokenAsync(client);
            return client;
        }
        catch
        {
            client.Dispose();
            throw;
        }
    }

    // NIEUW: Vernieuw het request-token na een wijziging van de identiteit.
    public static async Task RefreshCsrfTokenAsync(HttpClient client)
    {
        using var response = await client.GetAsync("/api/security/csrf");
        response.EnsureSuccessStatusCode();

        using var json = JsonDocument.Parse(
            await response.Content.ReadAsStringAsync());
        var token = json.RootElement.GetProperty("token").GetString();

        if (string.IsNullOrWhiteSpace(token))
        {
            throw new InvalidOperationException(
                "De API heeft geen CSRF-token teruggegeven.");
        }

        client.DefaultRequestHeaders.Remove("X-CSRF-TOKEN");
        client.DefaultRequestHeaders.Add("X-CSRF-TOKEN", token);
    }
}
