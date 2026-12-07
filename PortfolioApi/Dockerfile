FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
ARG API_PROJECT=backend/MovieLab.Api.csproj
COPY . .
RUN dotnet restore "$API_PROJECT"
RUN dotnet publish "$API_PROJECT" -c Release -o /out --no-restore /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
ENV ASPNETCORE_HTTP_PORTS=8080
COPY --from=build /out .
USER $APP_UID
EXPOSE 8080
# Pas de assemblynaam aan als je .csproj anders heet.
ENTRYPOINT ["dotnet", "PortfolioApi.dll"]