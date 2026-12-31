// "use client" : les totaux se recalculent quand les stats sont modifiées, et
// l'écran dépend de la vue choisie (DemoProvider)
"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { calculerStatsJoueur, joueursParNom } from "@/lib/demo/donnees";
import { formatMoyenne, libelleMatchsJoues, nomJoueur } from "@/lib/stats";
import { useDemo } from "./demo-provider";
import { ReserveAVue } from "./reserve-a-vue";

// Même liste que /equipe : un total et une moyenne de points par joueur
export function EquipeDemo() {
  const { vue, stats } = useDemo();

  if (vue !== "coach") return <ReserveAVue vue="coach" />;

  return (
    <ul className="space-y-2">
      {joueursParNom.map((joueur) => {
        const resume = calculerStatsJoueur(joueur, stats);

        return (
          <li key={joueur.id}>
            {/* Toute la carte est cliquable, avec un contour visible au clavier */}
            <Link
              href={`/demo/joueurs/${joueur.id}`}
              className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <Card className="ring-border transition-colors hover:bg-accent">
                <CardContent className="flex items-center justify-between gap-4">
                  {/* min-w-0 : un nom très long passe à la ligne */}
                  <div className="min-w-0">
                    <h2 className="font-heading text-xl font-semibold wrap-anywhere">
                      {nomJoueur(resume)}
                    </h2>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      {resume.matchs_joues}{" "}
                      {libelleMatchsJoues(resume.matchs_joues)}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p>
                      <span className="font-heading text-3xl font-bold text-primary tabular-nums">
                        {resume.total_points}
                      </span>{" "}
                      <span className="text-sm text-muted-foreground">pts</span>
                    </p>
                    <p className="text-sm text-muted-foreground tabular-nums">
                      {formatMoyenne(resume.moyenne_points)} / match
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
