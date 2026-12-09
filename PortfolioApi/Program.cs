using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PortfolioApi.Models;
using Microsoft.EntityFrameworkCore; 
using PortfolioApi.Data; 
using PortfolioApi.Services; 

// Creates the builder used to configure the web application.
var builder = WebApplication.CreateBuilder(args);

// Activeert API-controllers en valideert antiforgery-tokens bij schrijfacties.
builder.Services.AddControllersWithViews(options =>
{
    options.Filters.Add(new AutoValidateAntiforgeryTokenAttribute());
});

// Registers ProjectService so it can be injected through IProjectService.
builder.Services.AddScoped<IProjectService, ProjectService>();

// Registers BlogpostService so it can be injected through IBlogpostService.
builder.Services.AddScoped<IBlogpostService, BlogpostService>();

// Registers PortfolioDbContext for database access.
builder.Services.AddDbContext<PortfolioDbContext>(options =>
    // Configures Entity Framework Core to use SQL Server.
    options.UseSqlServer(
        // Reads the database connection string from configuration.
        builder.Configuration.GetConnectionString("PortfolioDb")));

        // Identity configureren voor gebruikers en rollen.
builder.Services.AddIdentityApiEndpoints<User>()
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<PortfolioDbContext>();

// Configureer de authenticatiecookie voor lokaal gebruik en productie.
var cookieSecurePolicy = builder.Environment.IsDevelopment()
    ? CookieSecurePolicy.SameAsRequest
    : CookieSecurePolicy.Always;

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "Portfolio.Auth";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = cookieSecurePolicy;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.Path = "/";
});

// Configureer CSRF-beveiliging. De frontend stuurt het request-token via deze header.
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.Name = "Portfolio.Antiforgery";
    options.Cookie.HttpOnly = true;
    options.Cookie.SecurePolicy = cookieSecurePolicy;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.Path = "/";
});

// Alleen Editor en Admin mogen gegevens wijzigen.
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("CanManageContent", policy =>
        policy.RequireRole("Editor", "Admin"));

// Registers Swagger to generate API documentation.
builder.Services.AddSwaggerGen();

// Registers the built-in OpenAPI document generation service.
builder.Services.AddOpenApi();

// Builds the application using the configured services.
var app = builder.Build();

// Checks whether the application is running in Development mode.
if (app.Environment.IsDevelopment())
{
    // Makes the built-in OpenAPI document available.
    app.MapOpenApi();

    // Enables the Swagger documentation endpoint.
    app.UseSwagger();

    // Enables the Swagger UI for testing API endpoints.
    app.UseSwaggerUI();
}

// Redirects HTTP requests to HTTPS when HTTPS is configured.
app.UseHttpsRedirection();

// Controleert of de gebruiker is ingelogd.
app.UseAuthentication();

// Adds the authorization middleware.
app.UseAuthorization();

// Connects the controller routes to the application.
app.MapControllers();

// Maak de standaardrollen aan bij het opstarten.
await RoleSeeder.SeedAsync(app.Services);

// Starts the application and listens for HTTP requests.
app.Run();

// Maakt Program toegankelijk voor HTTP-integratietests.
public partial class Program { }
