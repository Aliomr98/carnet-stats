// "use client" : l'affichage dépend de la vue choisie et des stats modifiées,
// qui vivent dans le navigateur (DemoProvider)
"use client";

import { TuileStat } from "@/components/tuile-stat";
import { formatDate } from "@/lib/date";
import { JOUEUR_DEMO, matchs } from "@/lib/demo/donnees";
import { FormulaireDemo } from "./formulaire-demo";
import { useDemo } from "./demo-provider";

// Même écran que /matchs/[id], sans le bouton de suppression
export function DetailMatchDemo({ matchId }: { matchId: number }) {
  const { vue, stats } = useDemo();
  const match = matchs.find((m) => m.id === matchId);
  // La page a déjà vérifié l'id : ce cas ne se présente pas
  if (!match) return null;

  const ligne = stats[matchId]?.[JOUEUR_DEMO.id];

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

      {vue === "coach" ? (
        <FormulaireDemo key={matchId} matchId={matchId} />
      ) : ligne ? (
        <div className="grid grid-cols-3 gap-2">
          <TuileStat libelle="Points" valeur={ligne.points} />
          <TuileStat libelle="Rebonds" valeur={ligne.rebounds} />
          <TuileStat libelle="Passes" valeur={ligne.assists} />
        </div>
      ) : (
        <p className="text-muted-foreground">Tu n&apos;as pas joué ce match.</p>
      )}
    </>
  );
}
