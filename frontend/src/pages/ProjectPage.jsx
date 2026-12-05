import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { getProject } from "../api/projects.js";

export default function ProjectPage() {
  // NIEUW: Haalt het project-id uit de URL.
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [status, setStatus] = useState("loading");
  const [geladenId, setGeladenId] = useState(null);

  // NIEUW: Haalt het juiste project op bij elk nieuw id.
  useEffect(() => {
    const controller = new AbortController();

    getProject(projectId, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;

        setProject(data);
        setStatus("success");
        setGeladenId(projectId);
      })
      .catch(error => {
        if (controller.signal.aborted) return;

        setStatus(error.status === 404 ? "notfound" : "error");
        setGeladenId(projectId);
      });

    // NIEUW: Voorkomt dat een oud verzoek nieuwe gegevens overschrijft.
    return () => controller.abort();
  }, [projectId]);

  // NIEUW: Toont een passende melding bij elke status.
  if (geladenId !== projectId || status === "loading") {
    return <p role="status">Project laden...</p>;
  }

  if (status === "error") {
    return <p role="alert">Het project kon niet worden geladen.</p>;
  }

  if (status === "notfound") {
    return (
      <>
        <p>Project niet gevonden.</p>
        <Link to="/projecten">Terug naar projecten</Link>
      </>
    );
  }

  return (
    <article>
      <h2>{project.titel}</h2>

      <p>{project.beschrijving}</p>

      <p>
        <strong>Categorie:</strong> {project.categorie}
      </p>

      <p>
        <strong>Datum:</strong>{" "}
        {new Date(project.datum).toLocaleDateString("nl-NL")}
      </p>

      {/* NIEUW: Toont een beschikbare HTTP- of HTTPS-link. */}
      {/^https?:\/\//i.test(project.gitHubUrl) && (
        <p>
          <a
            href={project.gitHubUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Bekijk op GitHub
          </a>
        </p>
      )}

      <Link to="/projecten">Terug naar projecten</Link>
    </article>
  );
}