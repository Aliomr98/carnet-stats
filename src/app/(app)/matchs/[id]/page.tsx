import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatDate } from "@/lib/date";
import { lireRole } from "@/lib/profil";
import { createClient } from "@/lib/supabase/server";
import { schemaIdMatch } from "./schema";
import { SupprimerMatch } from "./supprimer-match";
import { VueCoach } from "./vue-coach";
import { VueJoueur } from "./vue-joueur";

export const metadata: Metadata = {
  title: "Match — Carnet de stats",
};

export default function MatchPage({ params }: PageProps<"/matchs/[id]">) {
  return (
    // L'id de l'URL et la session ne sont connus qu'à la requête
    <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
      <DetailMatch params={params} />
    </Suspense>
  );
}

async function DetailMatch({
  params,
}: Pick<PageProps<"/matchs/[id]">, "params">) {
  const { id } = await params;
  const matchId = Number(id);

  // /matchs/abc ou /matchs/1.5 : inutile d'interroger la base
  if (!/^\d+$/.test(id) || !schemaIdMatch.safeParse(matchId).success) {
    notFound();
  }

  const supabase = await createClient();

  // SELECT id, played_on, opponent FROM matchs WHERE id = <matchId>
  const { data: match, error } = await supabase
    .from("matchs")
    .select("id, played_on, opponent")
    .eq("id", matchId)
    .maybeSingle();

  // Une panne n'est pas un match introuvable
  if (error) {
    return (
      <p role="alert" className="text-destructive">
        Impossible de charger le match. Réessaie dans un instant.
      </p>
    );
  }

  if (!match) {
    notFound();
  }

  const role = await lireRole();

  return (
    <>
      <header className="mb-8">
        <p className="text-sm font-medium text-muted-foreground">
          <time dateTime={match.played_on}>{formatDate(match.played_on)}</time>
        </p>
        <h1 className="font-heading text-3xl font-semibold uppercase wrap-break-word">
          {match.opponent}
        </h1>
      </header>

      {/* L'affichage dépend du rôle ; les droits, eux, sont appliqués par la RLS */}
      {role === "coach" ? (
        <>
          <VueCoach matchId={matchId} />
          <div className="mt-8 border-t pt-6">
            <SupprimerMatch matchId={matchId} />
          </div>
        </>
      ) : (
        <VueJoueur matchId={matchId} />
      )}
    </>
  );
}
