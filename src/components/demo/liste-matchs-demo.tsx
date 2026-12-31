// "use client" : la liste dépend de la vue choisie et des stats modifiées, qui
// vivent dans le navigateur (DemoProvider)
"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/lib/date";
import {
  JOUEUR_DEMO,
  matchsRecents,
  nomEquipe,
  type LigneStats,
} from "@/lib/demo/donnees";
import { useDemo } from "./demo-provider";

// Même liste que /matchs, sans le bouton « Nouveau match »
export function ListeMatchsDemo() {
  const { vue, stats } = useDemo();

  return (
    <>
      <p className="mb-6 text-muted-foreground">
        {nomEquipe}
        {vue === "coach" && (
          <>
            <br />
            <span className="text-foreground">
              Ouvre un match et change les stats pour essayer.
            </span>
          </>
        )}
        {vue === "joueur" && (
          <>
            <br />
            <span className="text-foreground">
              Tu es connecté comme {JOUEUR_DEMO.firstname}{" "}
              {JOUEUR_DEMO.lastname}, une joueuse. Chaque joueur ne voit que
              ses propres stats.
            </span>
          </>
        )}
      </p>

      <ul className="space-y-2">
        {matchsRecents.map((match) => (
          <li key={match.id}>
            {/* Toute la carte est cliquable (voir /matchs) */}
            <Link
              href={`/demo/matchs/${match.id}`}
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
                  {vue === "joueur" && (
                    <LigneJoueur ligne={stats[match.id]?.[JOUEUR_DEMO.id]} />
                  )}
                </CardContent>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

// La ligne du joueur de la démo sur un match
function LigneJoueur({ ligne }: { ligne: LigneStats | undefined }) {
  // Pas de ligne = n'a pas joué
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
