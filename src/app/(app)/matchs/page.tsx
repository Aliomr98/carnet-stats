import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/date";
import { lireRole } from "@/lib/profil";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Matchs — Carnet de stats",
};

type LigneStats = { points: number; rebounds: number; assists: number };

type Match = {
  id: number;
  played_on: string;
  opponent: string;
  // Demandé pour le joueur seulement
  stats?: LigneStats[];
};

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
  const estJoueur = (await lireRole()) === "player";

  // Coach :
  //   SELECT id, played_on, opponent FROM matchs
  //   ORDER BY played_on DESC, id DESC
  // Joueur :
  //   SELECT m.id, m.played_on, m.opponent, s.points, s.rebounds, s.assists
  //   FROM matchs m
  //   LEFT JOIN stats s ON s.match_id = m.id
  //   ORDER BY m.played_on DESC, m.id DESC
  // Pas de filtre sur player_id : la policy stats_select_coach_ou_proprietaire
  // ne renvoie à un joueur que ses propres lignes. Le LEFT JOIN garde les
  // matchs non joués. Le second tri départage deux matchs du même jour.
  const { data, error } = await supabase
    .from("matchs")
    // <string, Match> : les colonnes dépendant du rôle, supabase-js ne peut pas
    // en déduire le type du résultat, on le lui donne
    .select<string, Match>(
      estJoueur
        ? "id, played_on, opponent, stats(points, rebounds, assists)"
        : "id, played_on, opponent",
    )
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
          {/* Toute la carte est cliquable. group : la carte réagit au survol,
              au focus clavier et à la pression sur le lien (le survol n'existe
              pas au doigt). Seul le rétrécissement est animé. */}
          <Link
            href={`/matchs/${match.id}`}
            className="group block rounded-xl outline-none transition-transform duration-150 focus-visible:ring-3 focus-visible:ring-ring active:scale-99 motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <Card className="ring-border group-hover:bg-accent group-hover:ring-2 group-hover:ring-primary group-focus-visible:bg-accent group-focus-visible:ring-primary group-active:bg-accent group-active:ring-2 group-active:ring-primary">
              <CardContent>
                <p className="text-sm font-medium text-muted-foreground">
                  <time dateTime={match.played_on}>
                    {formatDate(match.played_on)}
                  </time>
                </p>
                <h2 className="font-heading text-xl font-semibold wrap-break-word">
                  {match.opponent}
                </h2>
                {match.stats && <LigneJoueur lignes={match.stats} />}
              </CardContent>
            </Card>
          </Link>
        </li>
      ))}
    </ul>
  );
}

// La ligne de la personne connectée sur un match
function LigneJoueur({ lignes }: { lignes: LigneStats[] }) {
  // Un joueur reçoit au plus une ligne par match (UNIQUE player_id, match_id).
  // Plusieurs lignes : c'est un coach dont le rôle a été mal lu, on n'affiche
  // pas les stats de quelqu'un d'autre comme si c'étaient les siennes.
  if (lignes.length > 1) return null;

  const ligne = lignes[0];

  // Pas de ligne = n'a pas joué (docs/modele.md)
  if (!ligne) {
    return (
      <Badge
        variant="secondary"
        className="mt-1 h-6 rounded-lg border-border text-sm"
      >
        Pas joué
      </Badge>
    );
  }

  return (
    <p className="mt-1 text-muted-foreground">
      <Valeur nombre={ligne.points} unite="point" />
      {" · "}
      <Valeur nombre={ligne.rebounds} unite="rebond" />
      {" · "}
      <Valeur nombre={ligne.assists} unite="passe" />
    </p>
  );
}

// « 12 points » : le chiffre ressort, et reste sur la même ligne que son unité
function Valeur({ nombre, unite }: { nombre: number; unite: string }) {
  return (
    <span className="whitespace-nowrap">
      <span className="font-heading text-lg font-semibold text-foreground">
        {nombre}
      </span>{" "}
      {nombre > 1 ? `${unite}s` : unite}
    </span>
  );
}
