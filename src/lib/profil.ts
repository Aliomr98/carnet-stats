import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export type Role = "coach" | "player";

// Rôle de la personne connectée, lu dans profiles.role. Sert uniquement à
// adapter l'affichage : les droits réels sont appliqués par la RLS.
// cache() : la navigation et la page le demandent pendant le même rendu,
// mais une seule requête part vers la base.
export const lireRole = cache(async (): Promise<Role> => {
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) return "player";

  // SELECT role FROM profiles WHERE id = <utilisateur connecté>
  const { data: profil } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", session.claims.sub)
    .maybeSingle();

  // Au moindre doute (profil absent, erreur), on affiche le moins de droits
  return profil?.role === "coach" ? "coach" : "player";
});
