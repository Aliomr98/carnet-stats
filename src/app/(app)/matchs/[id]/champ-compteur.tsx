// Pas de "use client" ici : ce composant n'est importé que par
// formulaire-stats.tsx, il fait donc déjà partie du code navigateur.

import { Minus, Plus } from "lucide-react";
import { useController, type Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { maximums, type SaisieStats } from "./schema";

// 44 × 44 px, bordure assez contrastée (3:1), et pas de zoom du téléphone quand
// on tape vite plusieurs fois
const classesBouton = "size-11 touch-manipulation border-input";

// Une stat d'un joueur : libellé, bouton −, champ, bouton +
export function ChampCompteur({
  control,
  index,
  playerId,
  nom,
  cle,
  libelle,
  unite,
}: {
  control: Control<SaisieStats>;
  index: number;
  playerId: string;
  nom: string;
  cle: keyof typeof maximums;
  libelle: string;
  // Avec son article, pour les libellés des boutons : « un point »
  unite: string;
}) {
  // useController relie le champ au formulaire et redessine ce composant quand
  // sa valeur change, ce qui permet de désactiver les boutons aux bornes
  const { field, fieldState } = useController({
    control,
    name: `joueurs.${index}.${cle}`,
  });

  const id = `${cle}-${playerId}`;
  const idErreur = `${id}-erreur`;
  const erreur = fieldState.error?.message;

  const texte = field.value.trim();
  const estEntier = /^\d*$/.test(texte);
  // Number("") vaut 0 : depuis un champ vide, + donne 1 et − reste désactivé.
  // Un bouton ne vide donc jamais un champ, et ne crée pas de 0 sur un vide.
  const nombre = Number(texte);
  const maximum = maximums[cle];

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="text-muted-foreground">
          {libelle}
        </Label>

        <div className="flex gap-2">
          {/* tabIndex -1 : Tab passe de champ en champ. Au clavier, la valeur
              se tape directement dans le champ. */}
          <Button
            type="button"
            variant="outline"
            tabIndex={-1}
            aria-label={`Retirer ${unite} à ${nom}`}
            disabled={!estEntier || nombre <= 0}
            // Au-dessus du maximum (valeur tapée), − ramène au maximum
            onClick={() =>
              field.onChange(String(Math.min(nombre - 1, maximum)))
            }
            className={classesBouton}
          >
            <Minus aria-hidden="true" />
          </Button>

          {/* type="text" : une saisie invalide reste visible et signalée, au
              lieu d'être lue comme un champ vide */}
          <Input
            {...field}
            id={id}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label={`${libelle} : ${nom}`}
            aria-invalid={erreur ? true : undefined}
            aria-describedby={erreur ? idErreur : undefined}
            className="h-11 w-16 bg-background px-2 text-center font-heading text-lg font-semibold tabular-nums md:text-lg"
          />

          <Button
            type="button"
            variant="outline"
            tabIndex={-1}
            aria-label={`Ajouter ${unite} à ${nom}`}
            disabled={!estEntier || nombre >= maximum}
            onClick={() => field.onChange(String(nombre + 1))}
            className={classesBouton}
          >
            <Plus aria-hidden="true" />
          </Button>
        </div>
      </div>

      {erreur && (
        <p
          id={idErreur}
          role="alert"
          className="mt-1 text-right text-sm text-destructive"
        >
          {erreur}
        </p>
      )}
    </div>
  );
}
