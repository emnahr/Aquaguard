// Classes Tailwind partagées (même principe que styles.js de TuniShop)

export const carte = "rounded-2xl border border-ligne bg-surface p-5 shadow-sm";

export const btn =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm " +
  "transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 dark:text-marine";

export const btnSecondaire =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-ligne bg-surface px-4 py-2 text-sm font-medium text-encre " +
  "transition hover:bg-accent-doux disabled:cursor-not-allowed disabled:opacity-50";

export const btnEntete =
  "inline-flex items-center gap-2 rounded-full border border-ligne bg-surface px-3 py-1.5 text-sm font-medium text-encre transition hover:bg-accent-doux";

export const champ =
  "w-full rounded-xl border border-ligne bg-surface px-3 py-2 text-sm text-encre placeholder:text-doux " +
  "focus:outline-none focus:ring-2 focus:ring-accent";

// Pastilles d'état : toujours une icône + un texte à côté (pas de couleur seule)
export const pastille = {
  critical: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  warning: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  info: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  ok: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
};

export const barreAlerte = {
  critical: "border-l-red-500",
  warning: "border-l-amber-500",
  info: "border-l-sky-500",
  ok: "border-l-emerald-500",
};
