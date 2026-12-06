// Frontière API : tout appel réseau passe par ici.
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
export const MODE_DEMO = import.meta.env.VITE_MODE_DEMO !== "false";

export async function requete(chemin, { method = "GET", corps } = {}) {
  const token = localStorage.getItem("token");
  const headers = {};
  if (corps) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`; // comme le TP4

  const res = await fetch(API_URL + chemin, {
    method,
    headers,
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  // token expiré (1 h) : on nettoie et on renvoie vers la connexion (sauf login/signup : là, 401 = mauvais mot de passe)
  if (res.status === 401 && token && !chemin.startsWith("/api/auth")) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }
  if (!res.ok) throw new Error(data.message || "Erreur serveur");return data;
}