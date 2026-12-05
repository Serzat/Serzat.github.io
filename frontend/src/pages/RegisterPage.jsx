import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { register } from "../api/auth.js";

export default function RegisterPage() {
  // Bewaar invoer, foutmelding en aanvraagstatus in state.
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();

  // Verstuur de gegevens. Ga bij succes naar inloggen en toon bij een fout de melding.
  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      await register({ email, password });
      navigate("/login");
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  // Laat de gebruiker een account aanmaken. De API bepaalt de rol.
  return (
    <section className="max-w-lg space-y-3">
      <h2 className="text-3xl font-bold">Registreren</h2>

      <p>De backend bepaalt welke rol je account krijgt.</p>

      <form onSubmit={submit} className="form-card">
        <label htmlFor="register-email">E-mailadres</label>

        <input
          id="register-email"
          type="email"
          required
          value={email}
          onChange={event => setEmail(event.target.value)}
        />

        <label htmlFor="register-password">
          Wachtwoord (minimaal 8 tekens)
        </label>

        <input
          id="register-password"
          type="password"
          minLength="8"
          maxLength="128"
          required
          value={password}
          onChange={event => setPassword(event.target.value)}
        />

        {error && <p role="alert">{error}</p>}

        <button className="btn-primary" disabled={busy}>
          {busy ? "Bezig…" : "Account maken"}
        </button>
      </form>

      <p>
        <Link className="text-amber-300 underline" to="/login">
          Terug naar inloggen
        </Link>
      </p>
    </section>
  );
}