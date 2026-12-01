// "use client" : react-hook-form gère la saisie, les erreurs sous les champs et
// l'état « Enregistrement… » dans le navigateur
"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { enregistrerStats, type ResultatStats } from "./actions";
import { schemaStats, type SaisieStats } from "./schema";

// L'ordre de ce tableau est l'ordre des colonnes, donc de la tabulation
const colonnes = [
  { cle: "points", entete: "Pts", libelle: "Points" },
  { cle: "rebounds", entete: "Reb", libelle: "Rebonds" },
  { cle: "assists", entete: "Pd", libelle: "Passes" },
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
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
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
      {/* Champs bloqués pendant l'envoi : rien de tapé ne sera écrasé */}
      <fieldset disabled={enCours}>
        {/* Table défile horizontalement si l'écran est trop étroit */}
        <Table>
          <TableHeader className="bg-muted">
            <TableRow>
              <TableHead className="text-muted-foreground uppercase">
                Joueur
              </TableHead>
              {colonnes.map(({ cle, entete }) => (
                <TableHead
                  key={cle}
                  className="px-1 text-right text-muted-foreground uppercase"
                >
                  {entete}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {saisie.joueurs.map(({ player_id }, index) => (
              <TableRow key={player_id}>
                <TableCell className="min-w-24 align-top whitespace-normal">
                  {/* Même hauteur qu'un champ, pour rester aligné avec lui */}
                  <span className="flex min-h-11 items-center text-base wrap-anywhere">
                    {noms[player_id]}
                  </span>
                </TableCell>

                {colonnes.map(({ cle, libelle }) => {
                  const erreur = errors.joueurs?.[index]?.[cle]?.message;
                  const idErreur = `${cle}-${player_id}-erreur`;

                  return (
                    <TableCell
                      key={cle}
                      className="w-18 px-1 text-right align-top whitespace-normal"
                    >
                      {/* type="text" : une saisie invalide reste visible et
                          signalée, au lieu d'être lue comme un champ vide */}
                      <Input
                        {...register(`joueurs.${index}.${cle}`)}
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        aria-label={`${libelle} : ${noms[player_id]}`}
                        aria-invalid={erreur ? true : undefined}
                        aria-describedby={erreur ? idErreur : undefined}
                        className="h-11 w-16 text-right font-heading text-lg font-semibold tabular-nums md:text-lg"
                      />
                      {erreur && (
                        <p
                          id={idErreur}
                          role="alert"
                          className="mt-1 text-sm text-destructive"
                        >
                          {erreur}
                        </p>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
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
