"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { lireRole } from "@/lib/profil";
import { createClient } from "@/lib/supabase/server";
import { schemaIdMatch, schemaStats, type SaisieStats } from "./schema";

export type ResultatStats =
  // joueurs : les valeurs telles qu'elles sont désormais en base
  | { ok: true; joueurs: SaisieStats["joueurs"] }
  | { ok: false; message: string };

export type EtatSuppression = { erreur?: string };

const REFUS_SAISIE = "Tu n'as pas le droit de modifier les stats.";
const REFUS_SUPPRESSION = "Tu n'as pas le droit de supprimer un match.";

// Identité puis droits, à chaque appel : une Server Action peut être appelée
// sans passer par la page
async function verifierAcces() {
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) {
    redirect("/login");
  }

  return { supabase, estCoach: (await lireRole()) === "coach" };
}

// Traduit un code d'erreur Postgres en message lisible
function messageEnregistrement(code: string) {
  // 42501 = « privilège insuffisant », renvoyé par la RLS
  if (code === "42501") return REFUS_SAISIE;
  // 23503 = clé étrangère : la ligne visée n'existe plus
  if (code === "23503") {
    return "Ce match ou un joueur n'existe plus. Recharge la page.";
  }
  return "Enregistrement impossible pour le moment. Réessaie dans un instant.";
}

// Les arguments viennent du navigateur : unknown tant que zod n'a pas validé
export async function enregistrerStats(
  matchId: unknown,
  saisie: unknown,
): Promise<ResultatStats> {
  const { supabase, estCoach } = await verifierAcces();
  if (!estCoach) {
    return { ok: false, message: REFUS_SAISIE };
  }

  const id = schemaIdMatch.safeParse(matchId);
  const stats = schemaStats.safeParse(saisie);
  if (!id.success || !stats.success) {
    return { ok: false, message: "Saisie invalide. Vérifie les champs." };
  }

  const aEnregistrer = [];
  const aEffacer: string[] = [];
  const joueurs: SaisieStats["joueurs"] = [];

  for (const ligne of stats.data.joueurs) {
    const { player_id, points, rebounds, assists } = ligne;

    // Trois champs vides = n'a pas joué : pas de ligne en base
    if (points === "" && rebounds === "" && assists === "") {
      aEffacer.push(player_id);
      joueurs.push(ligne);
      continue;
    }

    // Au moins un champ rempli : Number("") vaut 0 pour les champs vides
    const valeurs = {
      points: Number(points),
      rebounds: Number(rebounds),
      assists: Number(assists),
    };
    aEnregistrer.push({ player_id, match_id: id.data, ...valeurs });
    joueurs.push({
      player_id,
      points: String(valeurs.points),
      rebounds: String(valeurs.rebounds),
      assists: String(valeurs.assists),
    });
  }

  if (aEnregistrer.length > 0) {
    // INSERT INTO stats (player_id, match_id, points, rebounds, assists)
    // VALUES (…), (…)
    // ON CONFLICT (player_id, match_id) DO UPDATE
    //   SET points = excluded.points, rebounds = excluded.rebounds, …
    const { error } = await supabase
      .from("stats")
      .upsert(aEnregistrer, { onConflict: "player_id,match_id" });

    if (error) {
      return { ok: false, message: messageEnregistrement(error.code) };
    }
  }

  if (aEffacer.length > 0) {
    // DELETE FROM stats WHERE match_id = <id> AND player_id IN (…)
    const { error } = await supabase
      .from("stats")
      .delete()
      .eq("match_id", id.data)
      .in("player_id", aEffacer);

    if (error) {
      // Les deux requêtes ne forment pas une transaction : on le dit.
      // Réenregistrer suffit, l'opération peut être rejouée sans dommage.
      return {
        ok: false,
        message:
          error.code === "42501"
            ? REFUS_SAISIE
            : "Les lignes vidées n'ont pas pu être effacées. Enregistre à nouveau.",
      };
    }
  }

  revalidatePath(`/matchs/${id.data}`);
  return { ok: true, joueurs };
}

export async function supprimerMatch(
  matchId: unknown,
): Promise<EtatSuppression> {
  const { supabase, estCoach } = await verifierAcces();
  if (!estCoach) {
    return { erreur: REFUS_SUPPRESSION };
  }

  const id = schemaIdMatch.safeParse(matchId);
  if (!id.success) {
    return { erreur: "Match introuvable." };
  }

  // DELETE FROM matchs WHERE id = <id> RETURNING id
  // Les stats du match partent avec lui (ON DELETE CASCADE)
  const { data, error } = await supabase
    .from("matchs")
    .delete()
    .eq("id", id.data)
    .select("id");

  if (error) {
    return {
      erreur:
        error.code === "42501"
          ? REFUS_SUPPRESSION
          : "Suppression impossible pour le moment. Réessaie dans un instant.",
    };
  }

  // Un DELETE refusé par la RLS ne lève pas d'erreur : il supprime 0 ligne
  if (data.length === 0) {
    return {
      erreur:
        "Aucun match supprimé : il n'existe plus, ou tu n'en as pas le droit.",
    };
  }

  revalidatePath("/matchs");
  redirect("/matchs");
}
