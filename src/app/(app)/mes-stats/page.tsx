import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FicheJoueur } from "@/components/fiche-joueur";
import { lireRole } from "@/lib/profil";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Mes stats — Carnet de stats",
};

export default function MesStatsPage() {
  return (
    // La session n'est connue qu'à la requête
    <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
      <MaFiche />
    </Suspense>
  );
}

async function MaFiche() {
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) {
    redirect("/login");
  }

  // Un coach ne joue pas : sa place est sur la liste de l'équipe
  const role = await lireRole();
  if (role === "coach") {
    redirect("/equipe");
  }

  // L'id vient du jeton vérifié, jamais de l'URL
  return <FicheJoueur joueurId={session.claims.sub} titre="Mes stats" />;
}
