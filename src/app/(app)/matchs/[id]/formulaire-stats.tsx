// "use client" : react-hook-form gère la saisie, les erreurs sous les champs et
// l'état « Enregistrement… » dans le navigateur
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { enregistrerStats, type ResultatStats } from "./actions";
import { ChampCompteur } from "./champ-compteur";
import { schemaStats, type SaisieStats } from "./schema";

// L'ordre de ce tableau est l'ordre des lignes d'une carte, donc de la
// tabulation
const mesures = [
  { cle: "points", libelle: "Points", unite: "un point" },
  { cle: "rebounds", libelle: "Rebonds", unite: "un rebond" },
  { cle: "assists", libelle: "Passes", unite: "une passe" },
] as const;

export function FormulaireStats({
  matchId,
  noms,
  saisie,
}: {
  matchId: number;
  noms: Record<string, string>;
  saisie: SaisieStats;
}) {
  // enCours : true pendant l'envoi, pour bloquer le double envoi
  const [enCours, demarrer] = useTransition();
  const [resultat, setResultat] = useState<ResultatStats | null>(null);
  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<SaisieStats>({
    resolver: zodResolver(schemaStats),
    // values : le formulaire suit les données renvoyées par le serveur
    values: saisie,
  });

  // N'est appelé que si zod a validé tous les champs
  const enregistrer = handleSubmit((donnees) => {
    setResultat(null);
    demarrer(async () => {
      try {
        const reponse = await enregistrerStats(matchId, donnees);
        // Affiche ce qui est en base (les vides d'une ligne remplie valent 0)
        if (reponse.ok) reset({ joueurs: reponse.joueurs });
        setResultat(reponse);
      } catch (erreur) {
        // La redirection vers /login passe par une exception : on la relance
        unstable_rethrow(erreur);
        // Réseau coupé : on garde la saisie à l'écran
        setResultat({
          ok: false,
          message: "Envoi impossible. Vérifie ta connexion et réessaie.",
        });
      }
    });
  });

  return (
    // noValidate : les messages viennent de zod, pas des bulles du navigateur
    <form onSubmit={enregistrer} noValidate className="space-y-6">
      {/* Champs et boutons bloqués pendant l'envoi : rien de tapé ne sera
          écrasé */}
      <fieldset disabled={enCours} className="space-y-3">
        {/* Une carte par joueur : trois champs et leurs boutons ne tiennent pas
            côte à côte sur un téléphone */}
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
      </fieldset>

      <p className="text-sm text-muted-foreground">
        Laisse les trois champs vides pour un joueur qui n&apos;a pas joué.
      </p>

      {/* Erreur qui ne vient pas d'un champ précis (droits, réseau…) */}
      {resultat && !resultat.ok && (
        <p role="alert" className="text-sm text-destructive">
          {resultat.message}
        </p>
      )}

      {/* Le message disparaît dès qu'un champ est modifié */}
      <p role="status" className="text-sm font-medium empty:hidden">
        {resultat?.ok && !isDirty ? "Stats enregistrées." : null}
      </p>

      <Button
        type="submit"
        disabled={enCours}
        className="h-11 w-full text-base"
      >
        {enCours ? "Enregistrement…" : "Enregistrer"}
      </Button>
    </form>
  );
}
