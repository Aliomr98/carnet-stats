import { notFound } from "next/navigation";
import { TuileStat } from "@/components/tuile-stat";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/date";
import {
  formatMoyenne,
  libelleMatchsJoues,
  nomJoueur,
  type StatsJoueur,
} from "@/lib/stats";
import { createClient } from "@/lib/supabase/server";

// Fiche partagée par /joueurs/[id] (coach) et /mes-stats (joueur).
// Sans titre fourni, la fiche porte le nom du joueur.
export async function FicheJoueur({
  joueurId,
  titre,
}: {
  joueurId: string;
  titre?: string;
}) {
  const supabase = await createClient();

  // SELECT * FROM stats_joueurs WHERE player_id = <joueurId>
  // Les sommes et les moyennes sont calculées par la vue, en SQL
  const { data, error } = await supabase
    .from("stats_joueurs")
    .select("*")
    .eq("player_id", joueurId)
    .maybeSingle();

  if (error) {
    return (
      <p role="alert" className="text-destructive">
        Impossible de charger les stats. Réessaie dans un instant.
      </p>
    );
  }

  // Aucune ligne : id inconnu, compte coach, ou ligne masquée par la vue
  if (!data) {
    notFound();
  }

  const joueur: StatsJoueur = data;

  return (
    <>
      <h1 className="mb-2 font-heading text-3xl font-semibold uppercase wrap-anywhere">
        {titre ?? nomJoueur(joueur)}
      </h1>
      <p className="mb-6 text-muted-foreground">
        <span className="font-heading text-xl font-semibold text-foreground tabular-nums">
          {joueur.matchs_joues}
        </span>{" "}
        {libelleMatchsJoues(joueur.matchs_joues)}
      </p>

      {joueur.matchs_joues === 0 ? (
        <p className="text-muted-foreground">
          Les totaux et les moyennes apparaîtront après le premier match joué.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            <TuileStat
              libelle="Points"
              valeur={joueur.total_points}
              sousValeur={`${formatMoyenne(joueur.moyenne_points)} / match`}
            />
            <TuileStat
              libelle="Rebonds"
              valeur={joueur.total_rebounds}
              sousValeur={`${formatMoyenne(joueur.moyenne_rebounds)} / match`}
            />
            <TuileStat
              libelle="Passes"
              valeur={joueur.total_assists}
              sousValeur={`${formatMoyenne(joueur.moyenne_assists)} / match`}
            />
          </div>

          <h2 className="mt-8 mb-3 font-heading text-xl font-semibold uppercase">
            Match par match
          </h2>
          <DetailMatchs joueurId={joueurId} />
        </>
      )}
    </>
  );
}

// Les matchs joués par ce joueur, du plus récent au plus ancien
async function DetailMatchs({ joueurId }: { joueurId: string }) {
  const supabase = await createClient();

  // SELECT m.id, m.played_on, m.opponent, s.points, s.rebounds, s.assists
  // FROM matchs m
  // INNER JOIN stats s ON s.match_id = m.id
  // WHERE s.player_id = <joueurId>
  // ORDER BY m.played_on DESC, m.id DESC
  // !inner : les matchs sans ligne pour ce joueur sont écartés. Le filtre sur
  // player_id est nécessaire pour le coach, à qui la RLS montre toutes les lignes.
  const { data, error } = await supabase
    .from("matchs")
    .select("id, played_on, opponent, stats!inner(points, rebounds, assists)")
    .eq("stats.player_id", joueurId)
    .order("played_on", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    return (
      <p role="alert" className="text-destructive">
        Impossible de charger le détail des matchs. Réessaie dans un instant.
      </p>
    );
  }

  const matchs: {
    id: number;
    played_on: string;
    opponent: string;
    // 1 élément : la contrainte UNIQUE (player_id, match_id) l'impose
    stats: { points: number; rebounds: number; assists: number }[];
  }[] = data;

  // La date est placée sous l'adversaire : quatre colonnes au plus sur téléphone
  return (
    <Table className="text-base">
      <TableHeader className="bg-muted">
        <TableRow>
          <TableHead className="text-muted-foreground uppercase">
            Match
          </TableHead>
          <TableHead className="text-right text-muted-foreground uppercase">
            Pts
          </TableHead>
          <TableHead className="text-right text-muted-foreground uppercase">
            Reb
          </TableHead>
          <TableHead className="text-right text-muted-foreground uppercase">
            Pd
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {matchs.map((match) => (
          <TableRow key={match.id}>
            <TableCell className="whitespace-normal">
              <span className="block wrap-anywhere">{match.opponent}</span>
              <time
                dateTime={match.played_on}
                className="block text-sm text-muted-foreground"
              >
                {formatDate(match.played_on)}
              </time>
            </TableCell>
            <TableCell className="text-right font-heading text-lg font-semibold tabular-nums">
              {match.stats[0].points}
            </TableCell>
            <TableCell className="text-right font-heading text-lg font-semibold tabular-nums">
              {match.stats[0].rebounds}
            </TableCell>
            <TableCell className="text-right font-heading text-lg font-semibold tabular-nums">
              {match.stats[0].assists}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
