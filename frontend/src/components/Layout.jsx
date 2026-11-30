import { useEffect, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Bell, Building2, Droplets, FlaskConical, LogOut, Menu, ShieldAlert, UserRound, Users, X } from "lucide-react";
import useAuth from "../hooks/useAuth";
import useBuilding from "../hooks/useBuilding";
import useToggle from "../hooks/useToggle";
import BoutonTheme from "./BoutonTheme";
import { btnEntete } from "../styles";
import { ROLES, fmtHeure, titreAlerte, visiblePour } from "../utils";
import { MODE_DEMO } from "../api/client";

const MENU = {
  resident: [["/dashboard", "Mon étage", Building2]],
  concierge: [["/building", "Bâtiment", Building2], ["/alerts", "Alertes", ShieldAlert]],
  admin: [["/building", "Bâtiment", Building2], ["/alerts", "Alertes", ShieldAlert], ["/users", "Utilisateurs", Users], ["/demo", "Démo", FlaskConical]],
};

function Layout() {
  const { user, deconnexion } = useAuth();
  const { etat } = useBuilding();
  const navigate = useNavigate();
  const [menuOuvert, basculerMenu] = useToggle(false);
  const [toast, setToast] = useState("");
  const [masque, setMasque] = useState(null);

  const actives = etat.alertes.filter((a) => a.status !== "resolue" && visiblePour(user, a)).length;
  const items = MENU[user.role].filter(([chemin]) => MODE_DEMO || chemin !== "/demo");

  // Notification en direct d'une nouvelle alerte (équivalent de l'évènement socket alert:new)
  const derniere = etat.derniereAlerte && etat.alertes.find((x) => x.id === etat.derniereAlerte.id);
  const texteAlerte =
    derniere && derniere.id !== masque && visiblePour(user, derniere)
      ? `Nouvelle alerte : ${titreAlerte(derniere.type, derniere.etage)}`
      : "";

  useEffect(() => {
    if (!texteAlerte) return;
    const t = setTimeout(() => setMasque(derniere.id), 5000);
    return () => clearTimeout(t);
  }, [texteAlerte, derniere]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const sortir = () => {
    deconnexion();
    navigate("/login");
  };

  return (
    <div className="min-h-screen lg:pl-64">
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-marine p-4 text-slate-200 transition-transform lg:translate-x-0 ${
          menuOuvert ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-2 py-3">
          <img src="/aquaguard-mark.svg" alt="" className="size-9" />
          <div>
            <p className="font-titre text-lg font-extrabold text-white">AquaGuard</p>
            <p className="text-xs text-slate-400">Supervision de l’eau</p>
          </div>
          <button className="ml-auto lg:hidden" onClick={basculerMenu} aria-label="Fermer le menu"><X size={20} /></button>
        </div>
        <div className="my-3 rounded-xl border border-white/10 bg-white/5 p-3 text-sm">
          <p className="font-semibold text-white">Foyer universitaire</p>
          <p className="text-slate-400">4 étages · 5 capteurs simulés</p>
        </div>
        <nav className="flex-1 space-y-1" aria-label="Navigation principale">
          {items.map(([chemin, libelle, Icone]) => (
            <NavLink
              key={chemin}
              to={chemin}
              onClick={menuOuvert ? basculerMenu : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive ? "bg-white/10 text-white shadow-[inset_3px_0_0_#2ccfbf]" : "text-slate-300 hover:bg-white/5"
                }`
              }
            >
              <Icone size={18} aria-hidden="true" /> {libelle}
              {chemin === "/alerts" && actives > 0 && (
                <span className="ml-auto rounded-full bg-red-500/20 px-2 py-0.5 text-xs font-bold text-red-200">{actives}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 pt-3">
          <div className="flex items-center gap-3 px-2 pb-3">
            <UserRound size={28} className="rounded-full bg-white/10 p-1.5" aria-hidden="true" />
            <div className="min-w-0 text-sm">
              <p className="truncate font-semibold text-white">{user.nom}</p>
              <p className="text-slate-400">{ROLES[user.role]}{user.etage ? ` · étage ${user.etage}` : ""}</p>
            </div>
          </div>
          <button onClick={sortir} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/5">
            <LogOut size={16} /> Se déconnecter
          </button>
        </div>
      </aside>
      {menuOuvert && <div className="fixed inset-0 z-30 bg-black/50 lg:hidden" onClick={basculerMenu} />}

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-ligne bg-surface/95 px-4 py-3 backdrop-blur">
          <button className="lg:hidden" onClick={basculerMenu} aria-label="Ouvrir le menu"><Menu size={22} /></button>
          <span className="flex items-center gap-2 text-sm text-doux">
            <Droplets size={16} className="text-accent" aria-hidden="true" /> Capteurs simulés · {fmtHeure(etat.ts)}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <span className="relative inline-flex items-center gap-1 text-sm text-doux" aria-label={`${actives} alertes en cours`}>
              <Bell size={18} /> {actives}
            </span>
            <BoutonTheme />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
          <Outlet context={{ notifier: setToast }} />
        </main>
        <footer className="px-4 pb-4 text-center text-xs text-doux">
          Données simulées : l’architecture est réelle, l’efficacité de la pré-alerte n’est pas prouvée sur des mesures réelles.
        </footer>
      </div>

      {(texteAlerte || toast) && (
        <div role="status" className={`${btnEntete} fixed bottom-4 right-4 z-50 bg-marine! text-white! shadow-xl`}>
          {texteAlerte || toast}
        </div>
      )}
    </div>
  );
}

export default Layout;
