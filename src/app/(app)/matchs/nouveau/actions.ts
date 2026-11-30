"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// Ce que le formulaire affiche après une tentative ratée
export type EtatNouveauMatch = {
  erreurs: { played_on?: string; opponent?: string; formulaire?: string };
  // La saisie, renvoyée pour que la personne n'ait pas à la retaper
  valeurs: { played_on: string; opponent: string };
};

// Validation côté serveur : on ne fait jamais confiance au navigateur
const schemaMatch = z.object({
  // Format AAAA-MM-JJ, et la date doit exister (pas de 30 février)
  played_on: z.iso.date({ error: "Choisis la date du match." }),
  // trim() avant min(1) : une suite d'espaces est refusée
  opponent: z.string().trim().min(1, { error: "Saisis le nom de l'adversaire." }),
});

export async function creerMatch(
  _etatPrecedent: EtatNouveauMatch,
  formData: FormData,
): Promise<EtatNouveauMatch> {
  // Identité : une Server Action peut être appelée sans passer par la page
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) {
    redirect("/login");
  }

  const valeurs = {
    played_on: String(formData.get("played_on") ?? ""),
    opponent: String(formData.get("opponent") ?? ""),
  };

  const saisie = schemaMatch.safeParse(valeurs);
  if (!saisie.success) {
    const { fieldErrors } = z.flattenError(saisie.error);
    return {
      erreurs: {
        played_on: fieldErrors.played_on?.[0],
        opponent: fieldErrors.opponent?.[0],
      },
      valeurs,
    };
  }

  // INSERT INTO matchs (played_on, opponent) VALUES (…)
  // Les droits ne sont pas testés ici : la policy matchs_insert_coach
  // refuse l'insertion à toute personne qui n'est pas coach.
  const { error } = await supabase.from("matchs").insert(saisie.data);

  if (error) {
    // 42501 = code Postgres « privilège insuffisant », renvoyé par la RLS
    const message =
      error.code === "42501"
        ? "Tu n'as pas le droit de créer un match."
        : "Enregistrement impossible pour le moment. Réessaie dans un instant.";
    return { erreurs: { formulaire: message }, valeurs };
  }

  // La liste doit montrer le nouveau match
  revalidatePath("/matchs");
  redirect("/matchs");
}
