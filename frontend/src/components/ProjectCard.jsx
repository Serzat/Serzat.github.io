import { Link } from "react-router";

// NIEUW: Ontvangt een project via props en toont de gegevens.
export default function ProjectCard({ project }) {
  return (
    <article>
      <h3>{project.titel}</h3>

      <p>{project.beschrijving}</p>

      <p>Categorie: {project.categorie}</p>

      <p>
        Datum: {new Date(project.datum).toLocaleDateString("nl-NL")}
      </p>

      {/* NIEUW: Link naar de detailpagina van het project. */}
      <Link to={`/projecten/${project.id}`}>
        Bekijk project
      </Link>
    </article>
  );
}