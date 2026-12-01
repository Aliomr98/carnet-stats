import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { FicheJoueur } from "@/components/fiche-joueur";
import { lireRole } from "@/lib/profil";

export const metadata: Metadata = {
  title: "Joueur — Carnet de stats",
};

export default function JoueurPage({ params }: PageProps<"/joueurs/[id]">) {
  return (
    // L'id de l'URL et la session ne sont connus qu'à la requête
    <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
      <FicheCoach params={params} />
    </Suspense>
  );
}

async function FicheCoach({
  params,
}: Pick<PageProps<"/joueurs/[id]">, "params">) {
  // Redirection de confort (docs/ecrans.md) : la RLS reste le rempart
  const role = await lireRole();
  if (role !== "coach") {
    redirect("/mes-stats");
  }

  const { id } = await params;

  // profiles.id est un uuid : /joueurs/abc ferait une erreur Postgres,
  // on répond « introuvable » sans interroger la base
  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  return <FicheJoueur joueurId={id} />;
}
