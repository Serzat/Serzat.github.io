import { Link, Route, Routes } from "react-router";

export default function App() {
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

      {/* NIEUW: Toont de pagina die bij de URL hoort. */}
      <main>
        <Routes>
          <Route path="/" element={<h2>Who Am I</h2>} />
          <Route path="/projecten" element={<h2>Projecten</h2>} />
          <Route path="/blogposts" element={<h2>Blogposts</h2>} />
          <Route path="/contact" element={<h2>Contact</h2>} />
          <Route path="/login" element={<h2>Inloggen</h2>} />
          <Route path="/register" element={<h2>Registreren</h2>} />
          <Route path="*" element={<p>Pagina niet gevonden.</p>} />
        </Routes>
      </main>

      {/* NIEUW: Footer van de portfolio. */}
      <footer>
        <p>&copy; 2026 Serzat Karaman. All rights reserved.</p>
      </footer>
    </>
  );
}