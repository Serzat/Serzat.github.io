import { useState, useEffect } from "react";
import BlogpostCard from "../components/BlogpostCard.jsx";

// NIEUW: Importeert het formulier en de authenticatiegegevens.
import BlogpostForm from "../components/BlogpostForm.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

// NIEUW: Importeert de API-functies voor CRUD.
import {
  getBlogposts,
  createBlogpost,
  updateBlogpost,
  deleteBlogpost
} from "../api/blogposts.js";

export default function BlogpostsPage() {
  // NIEUW: Controleert of de gebruiker schrijfrechten heeft.
  const { canEdit } = useAuth();

  // NIEUW: Bewaart de blogposts en de status van de aanvraag.
  const [blogposts, setBlogposts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  // NIEUW: Bewaart de gekozen blogpost en de aanvraagstatus.
  const [editing, setEditing] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  // NIEUW: Haalt de blogposts op uit de eigen API.
  async function loadBlogposts(signal) {
    try {
      const data = await getBlogposts(signal);

      if (signal?.aborted) return;

      setBlogposts(data);
      setStatus(data.length > 0 ? "success" : "empty");

    } catch (error) {
      if (signal?.aborted) return;

      setError(error.message);
      setStatus("error");
    }
  }

  useEffect(() => {
    const controller = new AbortController();

    loadBlogposts(controller.signal);

    // NIEUW: Annuleert het verzoek bij het verlaten van de pagina.
    return () => controller.abort();
  }, []);

  // NIEUW: Voegt een blogpost toe of wijzigt een bestaande blogpost.
  async function saveBlogpost(blogpost) {
    if (!canEdit) return;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (editing) {
        await updateBlogpost(editing.id, blogpost);
      } else {
        await createBlogpost(blogpost);
      }

      setEditing(undefined);
      setMessage("Blogpost opgeslagen.");

      // NIEUW: Haalt de bijgewerkte lijst opnieuw op.
      await loadBlogposts();

    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  // NIEUW: Verwijdert een blogpost na bevestiging.
  async function removeBlogpost(blogpost) {
    if (!canEdit) return;

    if (!window.confirm(
      `Blogpost '${blogpost.titel}' verwijderen?`
    )) {
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      await deleteBlogpost(blogpost.id);

      setEditing(undefined);
      setMessage("Blogpost verwijderd.");

      await loadBlogposts();

    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="blog-posts">
      <h2>Blog</h2>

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
            Nieuwe blogpost
          </button>

          {editing !== undefined && (
            <BlogpostForm
              blogpost={editing}
              onSave={saveBlogpost}
              onCancel={() => setEditing(undefined)}
              busy={busy}
            />
          )}
        </>
      )}

      {/* NIEUW: Toont de verschillende schermtoestanden. */}
      {status === "loading" && (
        <p role="status">Blogposts laden...</p>
      )}

      {status === "error" && (
        <p>De blogposts zijn niet beschikbaar.</p>
      )}

      {status === "empty" && (
        <p>Er zijn nog geen blogposts.</p>
      )}

      {status === "success" && (
        <div>
          {/* NIEUW: Maakt voor elke blogpost een BlogpostCard. */}
          {blogposts.map(blogpost => (
            <div key={blogpost.id}>

              <BlogpostCard blogpost={blogpost} />

              {/* NIEUW: Toont beheerknoppen bij schrijfrechten. */}
              {canEdit && (
                <div className="actions">
                  <button
                    type="button"
                    onClick={() => setEditing(blogpost)}
                    disabled={busy}
                  >
                    Wijzigen
                  </button>

                  <button
                    type="button"
                    onClick={() => removeBlogpost(blogpost)}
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