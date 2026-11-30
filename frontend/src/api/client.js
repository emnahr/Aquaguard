// Frontière API : tout appel réseau passe par ici.
// Sans VITE_API_URL, l'application tourne en mode données simulées (aucun backend).
export const API_URL = import.meta.env.VITE_API_URL || "";
export const MODE_MOCK = API_URL === "";
export const MODE_DEMO = import.meta.env.VITE_MODE_DEMO !== "false";

export async function requete(chemin, { method = "GET", corps } = {}) {
  const res = await fetch(API_URL + chemin, {
    method,
    credentials: "include", // JWT en cookie httpOnly posé par le serveur
    headers: corps ? { "Content-Type": "application/json" } : undefined,
    body: corps ? JSON.stringify(corps) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || "Erreur serveur");
  return data;
}
