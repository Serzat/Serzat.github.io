import { apiRequest } from "./client.js";

// NIEUW: Haalt alle blogposts op.
export const getBlogposts = (signal) =>
  apiRequest("/blogposts", { signal });

// NIEUW: Haalt één blogpost op aan de hand van het id.
export const getBlogpost = (id, signal) =>
  apiRequest(`/blogposts/${id}`, { signal });

// NIEUW: Voegt een nieuwe blogpost toe.
export const createBlogpost = (blogpost) =>
  apiRequest("/blogposts", {
    method: "POST",
    body: blogpost
  });

// NIEUW: Wijzigt een bestaande blogpost.
export const updateBlogpost = (id, blogpost) =>
  apiRequest(`/blogposts/${id}`, {
    method: "PUT",
    body: blogpost
  });

// NIEUW: Verwijdert een bestaande blogpost.
export const deleteBlogpost = (id) =>
  apiRequest(`/blogposts/${id}`, {
    method: "DELETE"
  });