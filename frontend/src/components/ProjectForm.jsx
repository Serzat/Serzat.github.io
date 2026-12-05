import { useEffect, useState } from "react";

export default function ProjectForm({
  project,
  onSave,
  onCancel,
  busy
}) {
  // NIEUW: Bewaart de invoervelden en de validatiemelding in state.
  const [titel, setTitel] = useState("");
  const [beschrijving, setBeschrijving] = useState("");
  const [categorie, setCategorie] = useState("");
  const [gitHubUrl, setGitHubUrl] = useState("");
  const [datum, setDatum] = useState("");
  const [error, setError] = useState("");

  // NIEUW: Vult de velden bij wijzigen en maakt ze leeg bij toevoegen.
  useEffect(() => {
    setTitel(project?.titel ?? "");
    setBeschrijving(project?.beschrijving ?? "");
    setCategorie(project?.categorie ?? "");
    setGitHubUrl(project?.gitHubUrl ?? "");
    setDatum(project?.datum?.slice(0, 10) ?? "");
    setError("");
  }, [project]);

  // NIEUW: Controleert de invoer voordat het project wordt opgeslagen.
  async function submit(event) {
    event.preventDefault();

    if (titel.trim().length < 2 || titel.trim().length > 150) {
      setError("Titel moet tussen 2 en 150 tekens bevatten.");
      return;
    }

    if (!beschrijving.trim()) {
      setError("Beschrijving is verplicht.");
      return;
    }

    if (!categorie.trim()) {
      setError("Categorie is verplicht.");
      return;
    }

    if (!/^https?:\/\//i.test(gitHubUrl.trim())) {
      setError("Vul een geldige GitHub URL in.");
      return;
    }

    if (!datum) {
      setError("Datum is verplicht.");
      return;
    }

    setError("");

    // NIEUW: Geeft de ingevulde gegevens door aan de oudercomponent.
    await onSave({
      titel: titel.trim(),
      beschrijving: beschrijving.trim(),
      categorie: categorie.trim(),
      gitHubUrl: gitHubUrl.trim(),
      datum: datum + "T00:00:00"
    });
  }

  return (
    <form onSubmit={submit} className="form-card">

      <h3>
        {project ? "Project wijzigen" : "Project toevoegen"}
      </h3>

      <label htmlFor="project-titel">Titel</label>
      <input
        id="project-titel"
        type="text"
        value={titel}
        onChange={event => setTitel(event.target.value)}
        minLength="2"
        maxLength="150"
        required
        disabled={busy}
      />

      <label htmlFor="project-beschrijving">
        Beschrijving
      </label>
      <textarea
        id="project-beschrijving"
        value={beschrijving}
        onChange={event => setBeschrijving(event.target.value)}
        rows="5"
        required
        disabled={busy}
      />

      <label htmlFor="project-categorie">Categorie</label>
      <input
        id="project-categorie"
        type="text"
        value={categorie}
        onChange={event => setCategorie(event.target.value)}
        required
        disabled={busy}
      />

      <label htmlFor="project-github">GitHub URL</label>
      <input
        id="project-github"
        type="url"
        value={gitHubUrl}
        onChange={event => setGitHubUrl(event.target.value)}
        required
        disabled={busy}
      />

      <label htmlFor="project-datum">Datum</label>
      <input
        id="project-datum"
        type="date"
        value={datum}
        onChange={event => setDatum(event.target.value)}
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