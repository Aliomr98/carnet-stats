"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Pas de vérification d'identité à ajouter : signOut() n'agit que sur la
// session portée par les cookies de la personne qui appelle.
export async function seDeconnecter() {
  const supabase = await createClient();
  // "local" : on déconnecte cet appareil, pas les autres (téléphone, ordinateur)
  await supabase.auth.signOut({ scope: "local" });

  // Vide le cache de navigation : les pages déjà vues ne doivent pas
  // réapparaître pour la personne suivante sur le même navigateur
  revalidatePath("/", "layout");
  redirect("/login");
}
