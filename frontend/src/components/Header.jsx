import { Link } from "react-router";

export default function Header() {
  return (
    <>
      {/* NIEUW: Header met navigatie. */}
      <header>
        <section className="header-content">

          <h1>Serzat Karaman</h1>

          <nav aria-label="Hoofdnavigatie">
            <ul>
              <li><Link to="/">Who Am I</Link></li>
              <li><Link to="/projecten">Projecten</Link></li>
              <li><Link to="/blogposts">Blog</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/login">Inloggen</Link></li>
              <li><Link to="/register">Registreren</Link></li>
            </ul>
          </nav>

        </section>
      </header>
    </>
  );
}