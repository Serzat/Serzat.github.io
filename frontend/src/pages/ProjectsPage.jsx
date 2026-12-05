import { useState, useEffect } from "react";
import ProjectCard from "../components/ProjectCard.jsx";

// NIEUW: Importeert het formulier en de authenticatiegegevens.
import ProjectForm from "../components/ProjectForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

// NIEUW: Importeert de API-functies voor CRUD.
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject
} from "../api/projects.js";

export default function ProjectsPage() {
  // NIEUW: Controleert of de gebruiker schrijfrechten heeft.
  const { canEdit } = useAuth();

  // NIEUW: Bewaart de projecten en de status van de aanvraag.
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  // NIEUW: Bewaart de zoekterm en de sorteervolgorde.
  const [zoekterm, setZoekterm] = useState("");
  const [sortering, setSortering] = useState("nieuwste");

  // NIEUW: Bewaart het gekozen project en de aanvraagstatus.
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  // NIEUW: Haalt de projecten op uit de eigen API.
  async function loadProjects(signal) {
    try {
      const data = await getProjects(signal);

      if (signal?.aborted) return;

      setProjects(data);
      setStatus(data.length > 0 ? "success" : "empty");
    } catch (error) {
      if (signal?.aborted) return;

      setError(error.message);
      setStatus("error");
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    loadProjects(controller.signal);

    // NIEUW: Annuleert het verzoek bij het verlaten van de pagina.
    return () => controller.abort();
  }, []);

  // NIEUW: Voegt een project toe of wijzigt een bestaand project.
  async function saveProject(project) {
    if (!canEdit) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (editing) {
        await updateProject(editing.id, project);
      } else {
        await createProject(project);
      }

      setEditing(undefined);
      setMessage("Project opgeslagen.");

      // NIEUW: Haalt de bijgewerkte lijst opnieuw op.
      await loadProjects();

    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  // NIEUW: Verwijdert een project na bevestiging.
  async function removeProject(project) {
    if (!canEdit) return;

    if (!window.confirm(
      `Project '${project.titel}' verwijderen?`
    )) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await deleteProject(project.id);

      setEditing(undefined);
      setMessage("Project verwijderd.");

      await loadProjects();

    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  // NIEUW: Filtert de projecten op basis van de zoekterm.
  const gefilterdeProjecten = projects.filter(project =>
    `${project.titel} ${project.beschrijving} ${project.categorie}`
      .toLowerCase()
      .includes(zoekterm.toLowerCase())
  );

  // NIEUW: Sorteert de projecten op datum.
  const gesorteerdeProjecten = gefilterdeProjecten.sort((a, b) => {
    if (sortering === "nieuwste") {
      return new Date(b.datum) - new Date(a.datum);
    }

    return new Date(a.datum) - new Date(b.datum);
  });

  return (
    <section id="projects">
      <h2>Mijn Projecten</h2>

      <p>
        Hier vind je een overzicht van projecten waar ik tijdens mijn opleiding
        aan heb gewerkt.
      </p>

      {/* NIEUW: Toont meldingen na een CRUD-aanvraag. */}
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}

      {/* NIEUW: Alleen Editor en Admin zien het beheerformulier. */}
      {canEdit && (
        <>
          <button
            type="button"
            onClick={() => setEditing(null)}
            disabled={busy}
          >
            Nieuw project
          </button>

          {editing !== undefined && (
            <ProjectForm
              project={editing}
              onSave={saveProject}
              onCancel={() => setEditing(undefined)}
              busy={busy}
            />
          )}
        </>
      )}

      <label htmlFor="project-zoeken">
        Zoek op project, techniek of trefwoord:
      </label>

      <input
        type="text"
        id="project-zoeken"
        value={zoekterm}
        onChange={event => setZoekterm(event.target.value)}
      />

      <button onClick={() => setSortering("nieuwste")}>
        Nieuwste eerst
      </button>

      <button onClick={() => setSortering("oudste")}>
        Oudste eerst
      </button>

      {/* NIEUW: Toont de verschillende schermtoestanden. */}
      {status === "loading" && (
        <p role="status">Projecten laden...</p>
      )}

      {status === "error" && (
        <p>De projecten zijn niet beschikbaar.</p>
      )}

      {status === "empty" && (
        <p>Er zijn nog geen projecten.</p>
      )}

      {status === "success" && (
        <div id="project-list">
          {gesorteerdeProjecten.length === 0 && (
            <p>Geen projecten gevonden.</p>
          )}

          {/* NIEUW: Maakt voor elk project een ProjectCard. */}
          {gesorteerdeProjecten.map(project => (
            <div key={project.id}>

              <ProjectCard project={project} />

              {/* NIEUW: Toont beheerknoppen bij schrijfrechten. */}
              {canEdit && (
                <div className="actions">
                  <button
                    type="button"
                    onClick={() => setEditing(project)}
                    disabled={busy}
                  >
                    Wijzigen
                  </button>

                  <button
                    type="button"
                    onClick={() => removeProject(project)}
                    disabled={busy}
                  >
                    Verwijderen
                  </button>
                </div>
              )}

            </div>
          ))}
        </div>
      )}
    </section>
  );
}