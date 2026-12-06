import { requete } from "./client.js";

export async function connexion(email, mdp) {
  const { token, user } = await requete("/api/auth/login", {
    method: "POST",
    corps: { email, password: mdp },
  });
  localStorage.setItem("token", token);
  return user;
}

export async function inscription({ nom, email, mdp, code, etage }) {
  const { token, user } = await requete("/api/auth/signup", {
    method: "POST",
    corps: { nom, email, password: mdp, code, etage: Number(etage) },
  });
  localStorage.setItem("token", token);
  return user;
}