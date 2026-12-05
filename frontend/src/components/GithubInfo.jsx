import { useState, useEffect } from "react";

export default function GithubInfo() {
  // NIEUW: Bewaart de GitHub-gegevens en de laadstatus.
  const [githubData, setGithubData] = useState(null);
  const [status, setStatus] = useState("loading");

  // NIEUW: Haalt de gegevens op wanneer de component wordt geopend.
  useEffect(() => {
    const controller = new AbortController();

    // Creates a function that gets data from the GitHub API
    async function haalGithubDataOp() {
      try {
        // Sends a GET request to the GitHub API
        const response = await fetch(
          "https://api.github.com/users/Serzat",
          { signal: controller.signal }
        );

        // NIEUW: Controleert of het verzoek succesvol is.
        if (!response.ok) {
          throw new Error("Ophalen mislukt.");
        }

        // Converts the JSON response into a JavaScript object
        const data = await response.json();

        if (controller.signal.aborted) return;

        setGithubData(data);
        setStatus("success");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    haalGithubDataOp();

    // NIEUW: Annuleert het verzoek bij het verlaten van de pagina.
    return () => controller.abort();
  }, []);

  return (
    <section id="github-info">
      {/* Heading for the GitHub information section */}
      <h2>GitHub informatie</h2>

      {/* Shows loading or error messages */}
      {status === "loading" && (
        <p id="github-status" role="status">
          Gegevens laden...
        </p>
      )}

      {status === "error" && (
        <p id="github-status" role="alert">
          GitHub-gegevens konden niet worden geladen.
        </p>
      )}

      {/* NIEUW: Toont de opgehaalde gegevens met JSX. */}
      {status === "success" && (
        <div id="github-data">
          <p>Gebruikersnaam: {githubData.login}</p>
          <p>Publieke repositories: {githubData.public_repos}</p>
          <p>Volgers: {githubData.followers}</p>

          <a href={githubData.html_url}>
            Bekijk mijn GitHub-profiel
          </a>
        </div>
      )}
    </section>
  );
}