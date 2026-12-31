// "use client" : la vue choisie et les stats modifiées vivent dans le navigateur
// seulement. Rien n'est enregistré : tout disparaît au rechargement de la page.
"use client";

import { createContext, useContext, useState } from "react";
import { statsInitiales, type StatsDemo } from "@/lib/demo/donnees";

export type Vue = "coach" | "joueur";

type EtatDemo = {
  vue: Vue;
  changerVue: (vue: Vue) => void;
  stats: StatsDemo;
  setStats: (stats: StatsDemo) => void;
};

const Contexte = createContext<EtatDemo | null>(null);

// Placé dans le layout de /demo : il reste en place quand on passe d'une page
// de la démo à l'autre, donc les modifications suivent la navigation
export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [vue, changerVue] = useState<Vue>("coach");
  const [stats, setStats] = useState<StatsDemo>(statsInitiales);

  return (
    <Contexte value={{ vue, changerVue, stats, setStats }}>
      {children}
    </Contexte>
  );
}

export function useDemo() {
  const etat = useContext(Contexte);
  if (!etat) throw new Error("useDemo doit être utilisé dans DemoProvider");
  return etat;
}
