// "use client" : useActionState a besoin du navigateur pour afficher
// l'erreur renvoyée par la Server Action et l'état « Connexion… »
"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { seConnecter, type EtatConnexion } from "./actions";

const etatInitial: EtatConnexion = { erreur: null, email: "" };

export function LoginForm() {
  // etat : la dernière réponse de seConnecter
  // enCours : true pendant l'envoi, pour bloquer le double clic
  const [etat, action, enCours] = useActionState(seConnecter, etatInitial);

  // Relie les champs au message d'erreur pour les lecteurs d'écran
  const erreurId = etat.erreur ? "login-erreur" : undefined;

  return (
    <form action={action} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="email" className="text-muted-foreground">
          Email
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={etat.email}
          aria-invalid={etat.erreur ? true : undefined}
          aria-describedby={erreurId}
          // text-base y compris sur grand écran : sous 16 px, iOS zoome sur le champ
          className="h-11 text-base md:text-base"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-muted-foreground">
          Mot de passe
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={etat.erreur ? true : undefined}
          aria-describedby={erreurId}
          className="h-11 text-base md:text-base"
        />
      </div>

      {/* Message d'erreur près du formulaire, annoncé par les lecteurs d'écran */}
      {etat.erreur && (
        <p id="login-erreur" role="alert" className="text-sm text-destructive">
          {etat.erreur}
        </p>
      )}

      <Button
        type="submit"
        disabled={enCours}
        className="h-11 w-full text-base"
      >
        {enCours ? "Connexion…" : "Se connecter"}
      </Button>
    </form>
  );
}
