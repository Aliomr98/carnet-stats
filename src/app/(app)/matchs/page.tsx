import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { lireRole } from "@/lib/profil";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Matchs — Carnet de stats",
};

type Match = {
  id: number;
  played_on: string;
  opponent: string;
};

// played_on est une date sans heure ("2026-11-15"). new Date() la lit à minuit
// UTC : on formate aussi en UTC, pour ne jamais afficher la veille.
const formatDate = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "long",
  timeZone: "UTC",
});

export default function MatchsPage() {
  return (
    <>
      <h1 className="mb-8 font-heading text-3xl font-semibold uppercase">
        Matchs
      </h1>

      {/* Tout ce qui dépend de la session arrive en streaming, après le titre */}
      <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
        <BoutonNouveauMatch />
        <ListeMatchs />
      </Suspense>
    </>
  );
}

// Masquer le bouton est du confort : c'est la RLS qui interdit la création
async function BoutonNouveauMatch() {
  const role = await lireRole();
  if (role !== "coach") return null;

  return (
    <Link
      href="/matchs/nouveau"
      className={cn(buttonVariants(), "mb-6 h-11 w-full text-base")}
    >
      <Plus aria-hidden="true" />
      Nouveau match
    </Link>
  );
}

async function ListeMatchs() {
  const supabase = await createClient();

  // SELECT id, played_on, opponent FROM matchs ORDER BY played_on DESC, id DESC
  // Le second tri départage deux matchs joués le même jour.
  const { data, error } = await supabase
    .from("matchs")
    .select("id, played_on, opponent")
    .order("played_on", { ascending: false })
    .order("id", { ascending: false });

  // Une erreur n'est pas une liste vide : on ne dit pas « aucun match »
  if (error) {
    return (
      <p role="alert" className="text-destructive">
        Impossible de charger les matchs. Réessaie dans un instant.
      </p>
    );
  }

  const matchs: Match[] = data;

  if (matchs.length === 0) {
    return <p className="text-muted-foreground">Aucun match pour le moment.</p>;
  }

  return (
    <ul className="space-y-2">
      {matchs.map((match) => (
        <li key={match.id}>
          <Card className="ring-border">
            <CardContent>
              <p className="text-sm font-medium text-muted-foreground">
                <time dateTime={match.played_on}>
                  {formatDate.format(new Date(match.played_on))}
                </time>
              </p>
              <h2 className="font-heading text-xl font-semibold wrap-break-word">
                {match.opponent}
              </h2>
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
