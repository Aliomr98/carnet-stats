// "use client" : la confirmation s'ouvre dans le navigateur, et useActionState
// affiche l'erreur ou l'état « Suppression… »
"use client";

import { Trash2 } from "lucide-react";
import { useActionState, useLayoutEffect, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { supprimerMatch, type EtatSuppression } from "./actions";

const etatInitial: EtatSuppression = {};

export function SupprimerMatch({ matchId }: { matchId: number }) {
  const [ouvert, setOuvert] = useState(false);
  // bind fixe l'id du match comme premier argument de la Server Action
  const [etat, action, enCours] = useActionState(
    supprimerMatch.bind(null, matchId),
    etatInitial,
  );

  // Avec cacheComponents, la page quittée reste en mémoire, masquée : on ferme
  // le dialogue à ce moment-là pour ne pas le retrouver ouvert
  useLayoutEffect(() => () => setOuvert(false), []);

  return (
    <AlertDialog open={ouvert} onOpenChange={setOuvert}>
      <AlertDialogTrigger
        render={
          <Button variant="destructive" className="h-11 w-full text-base" />
        }
      >
        <Trash2 aria-hidden="true" />
        Supprimer le match
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl font-semibold">
            {/* &nbsp; : le « ? » ne passe jamais seul à la ligne */}
            Supprimer ce match et toutes ses stats&nbsp;?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Cette action est définitive.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {etat.erreur && (
          <p role="alert" className="text-sm text-destructive">
            {etat.erreur}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel
            variant="secondary"
            disabled={enCours}
            className="h-11 text-base"
          >
            Annuler
          </AlertDialogCancel>
          <form action={action}>
            <AlertDialogAction
              type="submit"
              variant="destructive"
              disabled={enCours}
              className="h-11 w-full text-base"
            >
              {enCours ? "Suppression…" : "Supprimer"}
            </AlertDialogAction>
          </form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
