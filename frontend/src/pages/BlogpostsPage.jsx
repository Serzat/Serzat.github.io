import { useState, useEffect } from "react";
import BlogpostCard from "../components/BlogpostCard.jsx";
import { getBlogposts } from "../api/blogposts.js";

export default function BlogpostsPage() {
  // NIEUW: Bewaart de blogposts en de status van de aanvraag.
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  // NIEUW: Haalt de blogposts op uit de eigen API.
  useEffect(() => {
    const controller = new AbortController();

    getBlogposts(controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;

        setBlogposts(data);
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

  return (
    <section id="blog-posts">
      <h2>Blog</h2>

      {/* NIEUW: Toont de verschillende schermtoestanden. */}
      {status === "loading" && (
        <p role="status">Blogposts laden...</p>
      )}

      {status === "error" && (
        <p role="alert">{error}</p>
      )}

      {status === "empty" && (
        <p>Er zijn nog geen blogposts.</p>
      )}

      {status === "success" && (
        <div>
          {/* NIEUW: Maakt voor elke blogpost een BlogpostCard. */}
          {blogposts.map(blogpost => (
            <BlogpostCard
              key={blogpost.id}
              blogpost={blogpost}
            />
          ))}
        </div>
      )}
    </section>
  );
}