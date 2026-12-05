import { Link } from "react-router";

// NIEUW: Ontvangt een blogpost via props en toont de gegevens.
export default function BlogpostCard({ blogpost }) {
  return (
    <article>
      <h3>{blogpost.titel}</h3>

      <p>
        Publicatiedatum: {
          new Date(blogpost.publicatiedatum)
            .toLocaleDateString("nl-NL")
        }
      </p>

      {/* NIEUW: Link naar de detailpagina van de blogpost. */}
      <Link to={`/blogposts/${blogpost.id}`}>
        Lees meer
      </Link>
    </article>
  );
}