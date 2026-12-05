import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import "./index.css";

// NIEUW: Importeert de provider voor authenticatie.
import { AuthProvider } from "./auth/AuthContext.jsx";

// NIEUW: BrowserRouter maakt navigatie tussen pagina's mogelijk.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      {/* NIEUW: Deelt de aanmeldstatus met alle componenten. */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
);