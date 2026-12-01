import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { lireRole } from "@/lib/profil";
import {
  formatMoyenne,
  libelleMatchsJoues,
  nomJoueur,
  type StatsJoueur,
} from "@/lib/stats";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Équipe — Carnet de stats",
};

export default function EquipePage() {
  return (
    <>
      <h1 className="mb-8 font-heading text-3xl font-semibold uppercase">
        Équipe
      </h1>

      <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
        <ListeJoueurs />
      </Suspense>
    </>
  );
}

async function ListeJoueurs() {
  // Redirection de confort (docs/ecrans.md). La protection des données, elle,
  // est dans la vue et la RLS : un joueur n'y lirait que sa propre ligne.
  const role = await lireRole();
  if (role !== "coach") {
    redirect("/mes-stats");
  }

  const supabase = await createClient();

  // SELECT * FROM stats_joueurs ORDER BY lastname, firstname
  const { data, error } = await supabase
    .from("stats_joueurs")
    .select("*")
    .order("lastname")
    .order("firstname");

  if (error) {
    return (
      <p role="alert" className="text-destructive">
        Impossible de charger l&apos;équipe. Réessaie dans un instant.
      </p>
    );
  }

  const joueurs: StatsJoueur[] = data;

  if (joueurs.length === 0) {
    return (
      <p className="text-muted-foreground">
        Aucun joueur dans l&apos;équipe pour le moment.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {joueurs.map((joueur) => (
        <li key={joueur.player_id}>
          {/* Toute la carte est cliquable, avec un contour visible au clavier */}
          <Link
            href={`/joueurs/${joueur.player_id}`}
            className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <Card className="ring-border transition-colors hover:bg-accent">
              <CardContent className="flex items-center justify-between gap-4">
                {/* min-w-0 : un nom très long passe à la ligne au lieu
                    de pousser le total hors de l'écran */}
                <div className="min-w-0">
                  <h2 className="font-heading text-xl font-semibold wrap-anywhere">
                    {nomJoueur(joueur)}
                  </h2>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {joueur.matchs_joues}{" "}
                    {libelleMatchsJoues(joueur.matchs_joues)}
                  </p>
                </div>

                <div className="shrink-0 text-right">
                  <p>
                    <span className="font-heading text-3xl font-bold text-primary tabular-nums">
                      {joueur.total_points}
                    </span>{" "}
                    <span className="text-sm text-muted-foreground">pts</span>
                  </p>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    {formatMoyenne(joueur.moyenne_points)} / match
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}
