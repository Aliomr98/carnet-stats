// "use client" : les totaux se recalculent quand les stats sont modifiées, et
// l'écran dépend de la vue choisie (DemoProvider)
"use client";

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
  calculerStatsJoueur,
  joueurs,
  matchsJoues,
} from "@/lib/demo/donnees";
import { formatMoyenne, libelleMatchsJoues, nomJoueur } from "@/lib/stats";
import { useDemo, type Vue } from "./demo-provider";
import { ReserveAVue } from "./reserve-a-vue";

// Même fiche que /joueurs/[id] (vue coach) et /mes-stats (vue joueur).
// Sans titre fourni, la fiche porte le nom du joueur.
export function FicheJoueurDemo({
  joueurId,
  vueRequise,
  titre,
}: {
  joueurId: string;
  vueRequise: Vue;
  titre?: string;
}) {
  const { vue, stats } = useDemo();

  if (vue !== vueRequise) return <ReserveAVue vue={vueRequise} />;

  const joueurChoisi = joueurs.find((j) => j.id === joueurId);
  // La page a déjà vérifié l'id : ce cas ne se présente pas
  if (!joueurChoisi) return null;

  const joueur = calculerStatsJoueur(joueurChoisi, stats);
  const detail = matchsJoues(joueurId, stats);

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
          {/* La date est placée sous l'adversaire : quatre colonnes au plus
              sur téléphone */}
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
              {detail.map(({ match, ligne }) => (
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
                    {ligne.points}
                  </TableCell>
                  <TableCell className="text-right font-heading text-lg font-semibold tabular-nums">
                    {ligne.rebounds}
                  </TableCell>
                  <TableCell className="text-right font-heading text-lg font-semibold tabular-nums">
                    {ligne.assists}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      )}
    </>
  );
}
