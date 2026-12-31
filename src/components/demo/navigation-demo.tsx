// "use client" : le choix « Vue coach / Vue joueur » change l'état de la démo
// (DemoProvider) et renvoie vers la liste des matchs
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDemo, type Vue } from "./demo-provider";

// Mêmes liens que la vraie barre (components/navigation.tsx), côté /demo
const liens: Record<Vue, { href: string; libelle: string }[]> = {
  coach: [
    { href: "/demo", libelle: "Matchs" },
    { href: "/demo/equipe", libelle: "Équipe" },
  ],
  joueur: [
    { href: "/demo", libelle: "Matchs" },
    { href: "/demo/mes-stats", libelle: "Mes stats" },
  ],
};

const vues: { valeur: Vue; libelle: string }[] = [
  { valeur: "coach", libelle: "Vue coach" },
  { valeur: "joueur", libelle: "Vue joueur" },
];

export function NavigationDemo() {
  const { vue, changerVue } = useDemo();
  const routeur = useRouter();

  function choisir(valeur: Vue) {
    if (valeur === vue) return;
    changerVue(valeur);
    // L'écran ouvert peut être réservé à l'autre vue : retour à la liste
    routeur.push("/demo");
  }

  return (
    <>
      <nav aria-label="Navigation de la démo" className="flex items-center gap-2">
        {liens[vue].map(({ href, libelle }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              buttonVariants({ variant: "ghost" }),
              "h-11 text-base",
            )}
          >
            {libelle}
          </Link>
        ))}
      </nav>

      {/* Deux boutons de même largeur : ils tiennent sur 375 px */}
      <div
        role="group"
        aria-label="Choix de la vue"
        className="grid grid-cols-2 gap-2 pt-1 pb-2"
      >
        {vues.map(({ valeur, libelle }) => (
          <Button
            key={valeur}
            type="button"
            variant={vue === valeur ? "default" : "outline"}
            aria-pressed={vue === valeur}
            onClick={() => choisir(valeur)}
            className="h-11 border-input text-base"
          >
            {libelle}
          </Button>
        ))}
      </div>
    </>
  );
}
