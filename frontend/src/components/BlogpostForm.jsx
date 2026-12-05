import { useEffect, useState } from "react";

export default function BlogpostForm({
  blogpost,
  onSave,
  onCancel,
  busy
}) {
  // NIEUW: Bewaart de invoervelden en de validatiemelding in state.
  const [titel, setTitel] = useState("");
  const [inhoud, setInhoud] = useState("");
  const [publicatiedatum, setPublicatiedatum] = useState("");
  const [error, setError] = useState("");

  // NIEUW: Vult de velden bij wijzigen en maakt ze leeg bij toevoegen.
  useEffect(() => {
    setTitel(blogpost?.titel ?? "");
    setInhoud(blogpost?.inhoud ?? "");
    setPublicatiedatum(
      blogpost?.publicatiedatum?.slice(0, 10) ?? ""
    );
    setError("");
  }, [blogpost]);

  // NIEUW: Controleert de invoer voordat de blogpost wordt opgeslagen.
  async function submit(event) {
    event.preventDefault();

    if (titel.trim().length < 2 || titel.trim().length > 150) {
      setError("Titel moet tussen 2 en 150 tekens bevatten.");
      return;
    }

    if (!inhoud.trim()) {
      setError("Inhoud is verplicht.");
      return;
    }

    if (!publicatiedatum) {
      setError("Publicatiedatum is verplicht.");
      return;
    }

    setError("");

    // NIEUW: Geeft de ingevulde gegevens door aan de oudercomponent.
    await onSave({
      titel: titel.trim(),
      inhoud: inhoud.trim(),
      publicatiedatum: publicatiedatum + "T00:00:00"
    });
  }

  return (
    <form onSubmit={submit} className="form-card">

      <h3>
        {blogpost ? "Blogpost wijzigen" : "Blogpost toevoegen"}
      </h3>

      <label htmlFor="blogpost-titel">Titel</label>
      <input
        id="blogpost-titel"
        type="text"
        value={titel}
        onChange={event => setTitel(event.target.value)}
        minLength="2"
        maxLength="150"
        required
        disabled={busy}
      />

      <label htmlFor="blogpost-inhoud">Inhoud</label>
      <textarea
        id="blogpost-inhoud"
        value={inhoud}
        onChange={event => setInhoud(event.target.value)}
        rows="8"
        required
        disabled={busy}
      />

      <label htmlFor="blogpost-datum">Publicatiedatum</label>
      <input
        id="blogpost-datum"
        type="date"
        value={publicatiedatum}
        onChange={event => setPublicatiedatum(event.target.value)}
        required
        disabled={busy}
      />

      {error && <p role="alert">{error}</p>}

      {/* NIEUW: Blokkeert de knoppen tijdens het opslaan. */}
      <div className="actions">
        <button type="submit" disabled={busy}>
          {busy ? "Bezig..." : "Opslaan"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
        >
          Annuleren
        </button>
      </div>

    </form>
  );
}