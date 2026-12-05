import { apiRequest } from "./client.js";

// NIEUW: Haalt alle projecten op.
export const getProjects = (signal) =>
  apiRequest("/projects", { signal });

// NIEUW: Haalt één project op aan de hand van het id.
export const getProject = (id, signal) =>
  apiRequest(`/projects/${id}`, { signal });

// NIEUW: Voegt een nieuw project toe.
export const createProject = (project) =>
  apiRequest("/projects", {
    method: "POST",
    body: project
  });

// NIEUW: Wijzigt een bestaand project.
export const updateProject = (id, project) =>
  apiRequest(`/projects/${id}`, {
    method: "PUT",
    body: project
  });

// NIEUW: Verwijdert een bestaand project.
export const deleteProject = (id) =>
  apiRequest(`/projects/${id}`, {
    method: "DELETE"
  });