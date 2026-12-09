// Bevat de HTTP-status en foutmelding van de API.
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// NIEUW: Haal voor elke schrijfactie een token op voor de huidige gebruiker.
async function getCsrfToken() {
  const response = await fetch("/api/security/csrf", {
    method: "GET",
    credentials: "include",
    cache: "no-store"
  });

  if (!response.ok) {
    throw new ApiError(response.status, "CSRF-token ophalen mislukt.");
  }

  const data = await response.json();
  if (!data.token) {
    throw new Error("De API heeft geen CSRF-token teruggegeven.");
  }

  return data.token;
}

// Verstuurt HTTP-verzoeken naar de backend.
export async function apiRequest(path, options = {}) {
  const { body, ...requestOptions } = options;
  const method = (requestOptions.method || "GET").toUpperCase();
  const headers = {
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...requestOptions.headers
  };

  // Voeg bij POST, PUT, PATCH en DELETE het CSRF-token toe.
  const isWriteRequest = !["GET", "HEAD", "OPTIONS", "TRACE"].includes(method);
  if (isWriteRequest) {
    headers["X-CSRF-TOKEN"] = await getCsrfToken();
  }

  const response = await fetch(`/api${path}`, {
    ...requestOptions,
    method,
    credentials: "include",
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });

  // NIEUW: Controleert of het verzoek succesvol is.
  if (!response.ok) {
    const meldingen = {
      400: "Ongeldige invoer.",
      401: "Niet ingelogd.",
      403: "Onvoldoende rechten.",
      404: "Gegevens niet gevonden."
    };

    throw new ApiError(
      response.status,
      meldingen[response.status] || "Er is een fout opgetreden."
    );
  }

  // Een 204-response bevat geen gegevens.
  if (response.status === 204) {
    return null;
  }

  return response.json();
}
