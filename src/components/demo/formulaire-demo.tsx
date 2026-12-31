// "use client" : react-hook-form gère la saisie et les erreurs sous les champs
// dans le navigateur, et l'enregistrement met à jour l'état de la démo
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { ChampCompteur } from "@/app/(app)/matchs/[id]/champ-compteur";
import { schemaStats, type SaisieStats } from "@/app/(app)/matchs/[id]/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  appliquerSaisie,
  joueursParNom,
  saisieDepuisStats,
} from "@/lib/demo/donnees";
import { nomJoueur } from "@/lib/stats";
import { useDemo } from "./demo-provider";

// Même ordre que le vrai formulaire (matchs/[id]/formulaire-stats.tsx)
const mesures = [
  { cle: "points", libelle: "Points", unite: "un point" },
  { cle: "rebounds", libelle: "Rebonds", unite: "un rebond" },
  { cle: "assists", libelle: "Passes", unite: "une passe" },
] as const;

// Le vrai formulaire envoie ses données à une Server Action qui écrit dans
// Supabase. Celui-ci garde le même dessin et la même validation (schemaStats),
// mais enregistre seulement dans la mémoire de la page.
export function FormulaireDemo({ matchId }: { matchId: number }) {
  const { stats, setStats } = useDemo();
  const [enregistre, setEnregistre] = useState(false);

  // Stable tant que les stats ne changent pas : le formulaire n'est remis à
  // zéro que lorsque les données changent vraiment
  const saisie = useMemo(
    () => saisieDepuisStats(stats, matchId),
    [stats, matchId],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<SaisieStats>({
    resolver: zodResolver(schemaStats),
    values: saisie,
  });

  const noms: Record<string, string> = {};
  for (const joueur of joueursParNom) {
    noms[joueur.id] = nomJoueur({ ...joueur, email: "" });
  }

  // N'est appelé que si zod a validé tous les champs
  const enregistrer = handleSubmit((donnees) => {
    const suivant = appliquerSaisie(stats, matchId, donnees.joueurs);
    setStats(suivant);
    // Affiche ce qui est gardé (les vides d'une ligne remplie valent 0)
    reset(saisieDepuisStats(suivant, matchId));
    setEnregistre(true);
  });

  return (
    // noValidate : les messages viennent de zod, pas des bulles du navigateur
    <form onSubmit={enregistrer} noValidate className="space-y-6">
      <div className="space-y-3">
        {saisie.joueurs.map(({ player_id }, index) => (
          <Card key={player_id}>
            <CardContent>
              {/* fieldset + legend : les lecteurs d'écran annoncent le joueur */}
              <fieldset>
                <legend className="mb-3 font-heading text-xl font-semibold wrap-anywhere">
                  {noms[player_id]}
                </legend>
                <div className="space-y-2">
                  {mesures.map((mesure) => (
                    <ChampCompteur
                      key={mesure.cle}
                      control={control}
                      index={index}
                      playerId={player_id}
                      nom={noms[player_id]}
                      {...mesure}
                    />
                  ))}
                </div>
              </fieldset>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">
        Laisse les trois champs vides pour un joueur qui n&apos;a pas joué.
      </p>

      {/* Le message disparaît dès qu'un champ est modifié */}
      <p role="status" className="text-sm font-medium empty:hidden">
        {enregistre && !isDirty ? "Stats enregistrées dans cette démo." : null}
      </p>

      <Button type="submit" className="h-11 w-full text-base">
        Enregistrer
      </Button>
    </form>
  );
}
