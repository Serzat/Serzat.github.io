import { useState, useEffect } from "react";
import ProjectCard from "../components/ProjectCard.jsx";
import { getProjects } from "../api/projects.js";

export default function ProjectsPage() {
  // NIEUW: Bewaart de projecten en de status van de aanvraag.
  const [projects, setProjects] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  // NIEUW: Bewaart de zoekterm en de sorteervolgorde.
  const [zoekterm, setZoekterm] = useState("");
  const [sortering, setSortering] = useState("nieuwste");

  // NIEUW: Haalt de projecten op uit de eigen API.
  useEffect(() => {
    const controller = new AbortController();

    getProjects(controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;

        setProjects(data);
        setStatus(data.length > 0 ? "success" : "empty");
      })
      .catch(error => {
        if (controller.signal.aborted) return;

        setError(error.message);
        setStatus("error");
      });

    // NIEUW: Annuleert het verzoek bij het verlaten van de pagina.
    return () => controller.abort();
  }, []);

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
        <p role="alert">{error}</p>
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
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
}