import { Link } from "react-router";

// NIEUW: Importeert de authenticatiegegevens.
import { useAuth } from "../auth/AuthContext.jsx";
import { useState } from "react";

export default function Header() {
  // NIEUW: Haalt de gebruiker en sessiefuncties op.
  const { user, authStatus, logout } = useAuth();

  // NIEUW: Bewaart een eventuele foutmelding.
  const [error, setError] = useState("");

  // NIEUW: Beëindigt de sessie van de gebruiker.
  async function uitloggen() {
    setError("");

    try {
      await logout();
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <>
      {/* NIEUW: Header met navigatie. */}
      <header>
        <section className="header-content">

          <h1>Serzat Karaman</h1>

          <nav aria-label="Hoofdnavigatie">
            <ul>
              <li><Link to="/">Who Am I</Link></li>
              <li><Link to="/projecten">Projecten</Link></li>
              <li><Link to="/blogposts">Blog</Link></li>
              <li><Link to="/contact">Contact</Link></li>

              {/* NIEUW: Toont de links wanneer niemand is ingelogd. */}
              {authStatus === "ready" && !user && (
                <>
                  <li><Link to="/login">Inloggen</Link></li>
                  <li><Link to="/register">Registreren</Link></li>
                </>
              )}

              {/* NIEUW: Toont de gegevens van de ingelogde gebruiker. */}
              {authStatus === "ready" && user && (
                <>
                  <li>
                    {user.email} ({user.roles.join(", ")})
                  </li>

                  <li>
                    <button type="button" onClick={uitloggen}>
                      Uitloggen
                    </button>
                  </li>
                </>
              )}
            </ul>
          </nav>

          {/* NIEUW: Toont een foutmelding als uitloggen mislukt. */}
          {error && <p role="alert">{error}</p>}

        </section>
      </header>
    </>
  );
}