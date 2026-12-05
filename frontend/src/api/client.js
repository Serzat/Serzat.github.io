// NIEUW: Bevat de HTTP-status en foutmelding van de API.
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// NIEUW: Verstuurt HTTP-verzoeken naar de backend.
export async function apiRequest(path, options = {}) {
  const { body, ...requestOptions } = options;

  const request = {
    ...requestOptions,
    credentials: "include",

    headers: {
      ...(body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
      ...requestOptions.headers
    },

    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {})
  };

  const response = await fetch(`/api${path}`, request);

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

  // NIEUW: Een 204-response bevat geen gegevens.
  if (response.status === 204) {
    return null;
  }

  return response.json();
}