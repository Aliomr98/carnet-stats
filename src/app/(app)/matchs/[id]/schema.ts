// Schémas partagés : le formulaire s'en sert pour afficher les erreurs sous les
// champs, et la Server Action les rejoue, car seul le serveur fait foi.
import { z } from "zod";

// matchs.id est un entier positif généré par la base
export const schemaIdMatch = z.int().positive();

// Bornes partagées avec les boutons − et + du formulaire
export const maximums = { points: 150, rebounds: 50, assists: 50 } as const;

// Un champ reste une chaîne, telle que saisie : "" (rien) n'est pas "0"
function champStat(maximum: number) {
  return (
    z
      .string()
      .trim()
      // Chiffres uniquement : ni signe moins, ni virgule, ni lettres
      .regex(/^\d*$/, { error: "Entier ≥ 0", abort: true })
      // Number("") vaut 0 : un champ vide passe la borne
      .refine((valeur) => Number(valeur) <= maximum, {
        error: `Max ${maximum}`,
      })
  );
}

export const schemaStats = z.object({
  joueurs: z.array(
    z.object({
      player_id: z.uuid(),
      points: champStat(maximums.points),
      rebounds: champStat(maximums.rebounds),
      assists: champStat(maximums.assists),
    }),
  ),
});

export type SaisieStats = z.infer<typeof schemaStats>;
