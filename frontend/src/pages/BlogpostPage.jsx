import { useState, useEffect } from "react";
import { Link, useParams } from "react-router";
import { getBlogpost } from "../api/blogposts.js";

export default function BlogpostPage() {
  // NIEUW: Haalt het blogpost-id uit de URL.
  const { blogpostId } = useParams();

  const [blogpost, setBlogpost] = useState(null);
  const [status, setStatus] = useState("loading");
  const [geladenId, setGeladenId] = useState(null);

  // NIEUW: Haalt de juiste blogpost op bij elk nieuw id.
  useEffect(() => {
    const controller = new AbortController();

    getBlogpost(blogpostId, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;

        setBlogpost(data);
        setStatus("success");
        setGeladenId(blogpostId);
      })
      .catch(error => {
        if (controller.signal.aborted) return;

        setStatus(error.status === 404 ? "notfound" : "error");
        setGeladenId(blogpostId);
      });

    // NIEUW: Voorkomt dat een oud verzoek nieuwe gegevens overschrijft.
    return () => controller.abort();
  }, [blogpostId]);

  // NIEUW: Toont een passende melding bij elke status.
  if (geladenId !== blogpostId || status === "loading") {
    return <p role="status">Blogpost laden...</p>;
  }

  if (status === "error") {
    return <p role="alert">De blogpost kon niet worden geladen.</p>;
  }

  if (status === "notfound") {
    return (
      <>
        <p>Blogpost niet gevonden.</p>
        <Link to="/blogposts">Terug naar blogposts</Link>
      </>
    );
  }

  return (
    <article>
      <h2>{blogpost.titel}</h2>

      <p>
        <strong>Publicatiedatum:</strong>{" "}
        {new Date(blogpost.publicatiedatum)
          .toLocaleDateString("nl-NL")}
      </p>

      <p>{blogpost.inhoud}</p>

      <Link to="/blogposts">Terug naar blogposts</Link>
    </article>
  );
}