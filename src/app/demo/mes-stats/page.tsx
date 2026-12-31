import { FicheJoueurDemo } from "@/components/demo/fiche-joueur-demo";
import { JOUEUR_DEMO } from "@/lib/demo/donnees";

// Équivalent de /mes-stats pour la démo : toujours le même joueur fictif
export default function MesStatsDemoPage() {
  return (
    <FicheJoueurDemo
      joueurId={JOUEUR_DEMO.id}
      vueRequise="joueur"
      titre="Mes stats"
    />
  );
}
