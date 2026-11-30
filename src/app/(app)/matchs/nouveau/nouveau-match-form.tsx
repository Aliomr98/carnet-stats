// "use client" : useActionState a besoin du navigateur pour afficher les
// erreurs renvoyées par la Server Action et l'état « Enregistrement… »
"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { creerMatch, type EtatNouveauMatch } from "./actions";

const etatInitial: EtatNouveauMatch = {
  erreurs: {},
  valeurs: { played_on: "", opponent: "" },
};

export function NouveauMatchForm() {
  // etat : la dernière réponse de creerMatch
  // enCours : true pendant l'envoi, pour bloquer le double envoi
  const [etat, action, enCours] = useActionState(creerMatch, etatInitial);
  const { erreurs, valeurs } = etat;

  return (
    <form action={action} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="played_on" className="text-muted-foreground">
          Date
        </Label>
        <Input
          id="played_on"
          name="played_on"
          type="date"
          required
          defaultValue={valeurs.played_on}
          aria-invalid={erreurs.played_on ? true : undefined}
          aria-describedby={erreurs.played_on ? "played_on-erreur" : undefined}
          // scheme-dark : calendrier et icône natifs lisibles sur fond sombre
          className="h-11 text-base scheme-dark md:text-base"
        />
        {erreurs.played_on && (
          <p
            id="played_on-erreur"
            role="alert"
            className="text-sm text-destructive"
          >
            {erreurs.played_on}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="opponent" className="text-muted-foreground">
          Adversaire
        </Label>
        <Input
          id="opponent"
          name="opponent"
          type="text"
          required
          defaultValue={valeurs.opponent}
          aria-invalid={erreurs.opponent ? true : undefined}
          aria-describedby={erreurs.opponent ? "opponent-erreur" : undefined}
          className="h-11 text-base md:text-base"
        />
        {erreurs.opponent && (
          <p
            id="opponent-erreur"
            role="alert"
            className="text-sm text-destructive"
          >
            {erreurs.opponent}
          </p>
        )}
      </div>

      {/* Erreur qui ne vient pas d'un champ précis (droits, réseau…) */}
      {erreurs.formulaire && (
        <p role="alert" className="text-sm text-destructive">
          {erreurs.formulaire}
        </p>
      )}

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
