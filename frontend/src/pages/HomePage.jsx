// NIEUW: Importeert de GitHub-component.
import GithubInfo from "../components/GithubInfo.jsx";

export default function HomePage() {
  return (
    <>
      {/* This div groups the Who Am I text and photo for the layout */}
      <div id="whoami">

        <article className="whoami-text">

          <h2>Who Am I</h2>

          <p>
            Mijn naam is Serzat Karaman en ik studeer HBO Software Engineering
            aan De Haagse Hogeschool. Tijdens mijn opleiding werk ik aan verschillende
            projecten waarbij ik ervaring opdoe met programmeren, webontwikkeling,
            databases en softwareontwerp.
          </p>

          <p>
            Naast mijn opleiding heb ik ook werkervaring binnen de ICT.
            Ik heb onder andere gewerkt met het repareren en onderhouden van computers,
            het onderhouden van websites en het helpen van klanten met technische vragen.
            Hierdoor heb ik naast programmeerkennis ook praktische ervaring met hardware
            en het oplossen van technische problemen.
          </p>

          <p>
            Mijn technische interesses liggen vooral bij softwareontwikkeling,
            backend development en data. Ik heb ervaring met onder andere Java,
            Python, C#, HTML, CSS, SQL en GitHub. Tijdens verschillende projecten
            heb ik deze technieken gebruikt om applicaties, websites en
            data-oplossingen te ontwikkelen.
          </p>

          <p>
            In mijn vrije tijd houd ik mij bezig met fitness en gaming.
            Ik vind het interessant om nieuwe technologieën te leren en mijn
            technische vaardigheden verder te ontwikkelen.
          </p>

        </article>

        {/* NIEUW: De profielfoto wordt geladen vanuit de public-map. */}
        <img
          className="whoami-photo"
          src="/images/profielfoto.jpg"
          alt="Foto van Serzat Karaman"
        />

      </div>

      {/* NIEUW: Toont de GitHub-informatie. */}
      <GithubInfo />
    </>
  );
}