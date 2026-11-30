import { Droplets } from "lucide-react";

// Page d'authentification en deux volets (template AquaGuard)
function CadreAuth({ titre, sousTitre, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-[#09273a] to-[#0d4e59] p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <img src="/aquaguard-mark.svg" alt="" className="size-10" />
          <span className="font-titre text-xl font-extrabold">AquaGuard</span>
        </div>
        <Droplets size={220} className="absolute -right-10 top-24 text-white/10" aria-hidden="true" />
        <div className="relative max-w-sm">
          <h2 className="text-3xl font-bold">Être averti quand l’eau faiblit, réagir quand elle revient.</h2>
          <p className="mt-3 text-slate-300">Un capteur de pression à l’entrée, un capteur de débit par étage, une trace de chaque incident.</p>
        </div>
        <p className="relative text-sm text-slate-400">Foyer universitaire · capteurs simulés</p>
      </div>
      <div className="grid place-items-center p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold">{titre}</h1>
          <p className="mb-6 mt-1 text-sm text-doux">{sousTitre}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

export default CadreAuth;
