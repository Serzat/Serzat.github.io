import { Route, Routes } from "react-router";

// NIEUW: Importeert de herbruikbare componenten.
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import HomePage from "./pages/HomePage.jsx";

// NIEUW: Importeert de contactpagina.
import ContactPage from "./pages/ContactPage.jsx";

// NIEUW: Importeert de overzichts- en detailpagina's.
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectPage from "./pages/ProjectPage.jsx";
import BlogpostsPage from "./pages/BlogpostsPage.jsx";
import BlogpostPage from "./pages/BlogpostPage.jsx";

// NIEUW: Importeert de authenticatiepagina's.
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";

export default function App() {
  return (
    <>
      {/* NIEUW: Header met navigatie. */}
      <Header />

      {/* NIEUW: Toont de pagina die bij de URL hoort. */}
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />

          {/* NIEUW: Overzicht en detail van projecten. */}
          <Route path="/projecten" element={<ProjectsPage />} />
          <Route
            path="/projecten/:projectId"
            element={<ProjectPage />}
          />

          {/* NIEUW: Overzicht en detail van blogposts. */}
          <Route path="/blogposts" element={<BlogpostsPage />} />
          <Route
            path="/blogposts/:blogpostId"
            element={<BlogpostPage />}
          />

          <Route path="/contact" element={<ContactPage />} />

          {/* NIEUW: Routes voor inloggen en registreren. */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="*"
            element={<p>Pagina niet gevonden.</p>}
          />
        </Routes>
      </main>

      {/* NIEUW: Footer van de portfolio. */}
      <Footer />
    </>
  );
}