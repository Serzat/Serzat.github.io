# Portfolio – Serzat Karaman

Dit project bestaat uit een React-frontend, een ASP.NET Core Web API en een SQL Server-database. Lokaal draaien de drie onderdelen samen met Docker Compose. GitHub Actions voert de bestaande backendtests en de frontendbuild uit en publiceert na geslaagde controles de applicatie-images naar Azure Container Registry. Daarna worden de Azure Container Apps bijgewerkt.

## Technologie

- Backend: ASP.NET Core 10, ASP.NET Core Identity en Entity Framework Core 10.
- Frontend: React, Vite en Nginx.
- Database: Microsoft SQL Server 2022 lokaal en Azure SQL Database in Azure.
- Containers: Docker en Docker Compose.
- CI/CD: GitHub Actions en Azure Container Registry.
- Hosting: Azure Container Apps.

## Projectstructuur

```text
.github/workflows/ci-cd.yml     GitHub Actions-workflow
PortfolioApi/                   ASP.NET Core API
PortfolioApi.Tests/             Bestaande xUnit-tests
frontend/                       React-applicatie en Nginx-configuratie
compose.yaml                    Lokale database, API en frontend
.env.example                    Voorbeeldconfiguratie zonder geheimen
docs/architectuur.drawio        Bewerkbaar architectuurschema
```

## Lokaal starten met Docker Compose

### Benodigdheden

- Docker Desktop met Linux-containers en Docker Compose.
- .NET 10 SDK voor Entity Framework-migraties en tests.
- Node.js 22.22 of hoger binnen major-versie 22 is nodig wanneer de frontend buiten Docker wordt gebouwd.

### 1. Lokale configuratie instellen

Maak in de repositoryroot een `.env`-bestand op basis van het voorbeeld:

```powershell
Copy-Item .env.example .env
```

Open `.env` en vervang de voorbeeldwaarde van `MSSQL_SA_PASSWORD` door een eigen sterk lokaal wachtwoord. Het echte `.env`-bestand wordt door `.gitignore` en `.dockerignore` uitgesloten en mag niet worden gecommit.

Gebruik in de PowerShell-sessie waarin je de migraties uitvoert hetzelfde wachtwoord:

```powershell
$env:MSSQL_SA_PASSWORD = "VUL_HIER_HETZELFDE_LOKALE_WACHTWOORD_IN"
```

### 2. Database starten

```powershell
docker compose up -d db
```

De database is lokaal bereikbaar via `127.0.0.1,1434`. Binnen het Docker Compose-netwerk gebruikt de API de servicenaam `db` en poort `1433`.

### 3. EF Core-migraties toepassen

Installeer de gebruikte EF Core-toolversie als deze nog niet beschikbaar is:

```powershell
dotnet tool install --global dotnet-ef --version 10.0.13
```

Stel de connectionstring voor de lokale database in en pas de migraties toe:

```powershell
$env:ConnectionStrings__PortfolioDb = "Server=127.0.0.1,1434;Database=PortfolioDb;User Id=sa;Password=$env:MSSQL_SA_PASSWORD;TrustServerCertificate=True"
dotnet ef database update --project PortfolioApi/PortfolioApi.csproj --context PortfolioDbContext
```

EF Core maakt de tabellen aan op basis van de migraties in `PortfolioApi/Migrations`.

### 4. De drie onderdelen starten

```powershell
docker compose up --build -d
docker compose ps
```

Open daarna de website:

- Frontend: `http://localhost:8080`
- De frontend stuurt `/api`-verzoeken via Nginx door naar de API-container.
- De API maakt verbinding met SQL Server via de servicenaam `db`.

De database gebruikt het benoemde volume `portfolio-data`. Wanneer containers opnieuw worden aangemaakt, blijft de database-inhoud in dit volume staan.

```powershell
docker compose up --build -d --force-recreate
```

`docker compose down` verwijdert de containers maar behoudt het volume. Gebruik `docker compose down -v` niet wanneer je de opgeslagen databasegegevens wilt behouden; met `-v` wordt ook het volume verwijderd.

## Tests uitvoeren

De integratietests gebruiken een aparte database met de naam `PortfolioDb_Test`. Start eerst de lokale SQL Server-container en stel de testdatabaseverbinding en het testwachtwoord in via User Secrets:

```powershell
$env:ConnectionStrings__PortfolioDb = "Server=127.0.0.1,1434;Database=PortfolioDb_Test;User Id=sa;Password=$env:MSSQL_SA_PASSWORD;TrustServerCertificate=True"
dotnet ef database update --project PortfolioApi/PortfolioApi.csproj --context PortfolioDbContext

dotnet user-secrets set "ConnectionStrings:PortfolioDb_Test" "Server=127.0.0.1,1434;Database=PortfolioDb_Test;User Id=sa;Password=$env:MSSQL_SA_PASSWORD;TrustServerCertificate=True" --project PortfolioApi/PortfolioApi.csproj
dotnet user-secrets set "TestData:Password" "KIES_EEN_STERK_TESTWACHTWOORD123!" --project PortfolioApi/PortfolioApi.csproj
```

Voer daarna de bestaande xUnit-tests uit:

```powershell
dotnet test PortfolioApi.Tests/PortfolioApi.Tests.csproj -c Release
```

De tests controleren onder andere registratie, login, logout, de rollen Gast/Editor/Admin, de HTTP-statuscodes, project-CRUD, blogpost-CRUD en CSRF-bescherming. De testdatabase is gescheiden van de lokale portfolio-database.

De frontendbuild kan afzonderlijk worden gecontroleerd:

```powershell
cd frontend
npm ci
npm run build
cd ..
```

## Rollen beschikbaar maken voor handmatige controle

Bij het opstarten maakt `RoleSeeder` de rollen `Gast`, `Editor` en `Admin` aan als deze nog niet bestaan. Nieuwe registraties krijgen automatisch de rol `Gast`.

Om een bestaande testgebruiker tijdelijk Editor- of Admin-rechten te geven, voer je de volgende SQL uit op de database. Vervang het e-mailadres en de rolnaam. De gebruiker moet eerst via de website geregistreerd zijn.

```sql
DECLARE @Email nvarchar(256) = N'editor@example.com';
DECLARE @RoleName nvarchar(256) = N'Editor';

-- Verwijder eerst de Gast-rol van deze testgebruiker.
DELETE userRole
FROM AspNetUserRoles AS userRole
INNER JOIN AspNetUsers AS users ON users.Id = userRole.UserId
INNER JOIN AspNetRoles AS roles ON roles.Id = userRole.RoleId
WHERE users.Email = @Email
  AND roles.Name = N'Gast';

-- Ken de gekozen rol toe als deze nog niet is toegekend.
INSERT INTO AspNetUserRoles (UserId, RoleId)
SELECT users.Id, roles.Id
FROM AspNetUsers AS users
CROSS JOIN AspNetRoles AS roles
WHERE users.Email = @Email
  AND roles.Name = @RoleName
  AND NOT EXISTS (
      SELECT 1
      FROM AspNetUserRoles AS existingRole
      WHERE existingRole.UserId = users.Id
        AND existingRole.RoleId = roles.Id
  );
```

Gebruik voor een Admin-test `@RoleName = N'Admin'`. De backend controleert de rechten zelf: alleen Editor en Admin mogen projecten en blogposts aanmaken, wijzigen en verwijderen. De frontend verbergt beheerfuncties voor gebruikers zonder deze rollen, maar is niet de beveiligingslaag.

## Beveiliging

- De authenticatie verloopt via een Identity-cookie.
- De authenticatiecookie heeft `HttpOnly` en `SameSite=Lax`.
- In Azure (Production) worden authenticatie- en antiforgery-cookies met `Secure` verstuurd. In lokale Development-modus volgt `Secure` het lokale HTTP/HTTPS-verzoek, zodat de lokale Compose-website op HTTP kan werken.
- Voor iedere schrijfactie vraagt de centrale frontend-API-client een antiforgery-token op bij `GET /api/security/csrf` en stuurt dit mee via de header `X-CSRF-TOKEN`.
- De API valideert het token centraal voor onveilige HTTP-methoden. Login, registratie en logout vallen hier ook onder.
- Authenticatie en rolcontrole blijven daarnaast verplicht. CSRF-bescherming vervangt deze controles niet.
- Connectionstrings en wachtwoorden worden via lokale `.env`/User Secrets of Azure Container App secrets ingesteld. Echte geheimen staan niet in de repository.

## Azure en opnieuw publiceren

De Azure-resources voor deze publicatie staan in resource group `rg-portfolio-opdracht6` in Sweden Central:

- Azure Container Registry: `portfolioserzatacr`.
- Backend Container App: `portfolio-api-standard`.
- Frontend Container App: `portfolio-frontend`.
- Azure SQL Database: `PortfolioDb`.

### Azure-configuratie

- De backend Container App krijgt `ConnectionStrings__PortfolioDb` via een Container App secret. Zet de echte Azure SQL-connectionstring uitsluitend in de secret/configuratie van Azure.
- De frontend Container App krijgt `API_ORIGIN` met het HTTPS-adres van de backend Container App. Nginx gebruikt dit adres om `/api`-verzoeken naar de backend door te sturen.
- De Azure SQL-database wordt via TLS benaderd.
- De Container Apps halen hun images uit Azure Container Registry.

### GitHub Actions-secrets

Voeg in de repository bij **Settings → Secrets and variables → Actions → Repository secrets** de volgende secrets toe:

- `AZURE_CLIENT_ID`
- `AZURE_TENANT_ID`
- `AZURE_SUBSCRIPTION_ID`

De workflow gebruikt OpenID Connect (OIDC) met de federated credentials van de user-assigned managed identity. Er wordt geen client secret in de workflow opgeslagen. De identity heeft de benodigde rechten op ACR en de twee Container Apps.

### Publiceren

De workflow staat in `.github/workflows/ci-cd.yml`.

1. Bij een push naar `main` of `Website` start de workflow.
2. De `verify`-job start een tijdelijke SQL Server-testdatabase, past de EF Core-migraties toe, voert de bestaande xUnit-tests uit en bouwt de React-frontend.
3. Alleen wanneer `verify` slaagt, start de `deploy`-job.
4. De workflow meldt zich via OIDC aan bij Azure, bouwt de backend- en frontend-images en publiceert deze naar ACR met de commit-SHA als tag.
5. De workflow werkt daarna de twee bestaande Azure Container Apps bij met de nieuwe images.

Een pull request naar `main` voert de controles uit, maar publiceert niet. Je kunt de workflow ook handmatig starten via **Actions → Portfolio CI en CD → Run workflow** op `main` of `Website`.

Voor de Azure-database kunnen de migraties eenmalig vanaf een vertrouwde ontwikkelomgeving worden toegepast. Stel daarvoor tijdelijk `ConnectionStrings__PortfolioDb` in op de Azure SQL-connectionstring en voer uit:

```powershell
dotnet ef database update --project PortfolioApi/PortfolioApi.csproj --context PortfolioDbContext
```

Gebruik geen echte connectionstrings of wachtwoorden in README, screenshots, commits of de procesverantwoording.

## Architectuur

Het bewerkbare schema met de lokale Docker Compose-omgeving en de Azure-publicatie staat in [`docs/architectuur.drawio`](docs/architectuur.drawio). Het schema toont de containers, de database, de registry en de route van browser naar frontend, API en database.

Twee belangrijke publicatiekeuzes:

1. Nginx serveert de React-productiebuild en stuurt `/api` via `API_ORIGIN` door naar de backend. Daardoor gebruikt de browser één publiek adres voor frontend en API en worden Identity-cookies op dezelfde website gebruikt.
2. Lokaal staat de SQL Server-data in het benoemde Docker-volume `portfolio-data`. In Azure staat de data in Azure SQL Database, los van de levensduur van de applicatiecontainers. Het vervangen van de frontend- of backendcontainer verwijdert de opgeslagen project- en blogpostgegevens daardoor niet.
