import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FicheJoueurDemo } from "@/components/demo/fiche-joueur-demo";
import { joueurs } from "@/lib/demo/donnees";

// Les 8 joueurs de la démo sont connus d'avance : pages préparées à la
// construction
export function generateStaticParams() {
  return joueurs.map((joueur) => ({ id: joueur.id }));
}

export default function JoueurDemoPage({
  params,
}: PageProps<"/demo/joueurs/[id]">) {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
      <Fiche params={params} />
    </Suspense>
  );
}

async function Fiche({
  params,
}: Pick<PageProps<"/demo/joueurs/[id]">, "params">) {
  const { id } = await params;

  if (!joueurs.some((joueur) => joueur.id === id)) {
    notFound();
  }

  return <FicheJoueurDemo joueurId={id} vueRequise="coach" />;
}
