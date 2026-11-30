"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

// Ce que le formulaire affiche après une tentative ratée
export type EtatConnexion = {
  erreur: string | null;
  // L'email saisi, renvoyé pour que la personne n'ait pas à le retaper
  email: string;
};

// Validation côté serveur : on ne fait jamais confiance au navigateur
const schemaConnexion = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export async function seConnecter(
  _etatPrecedent: EtatConnexion,
  formData: FormData,
): Promise<EtatConnexion> {
  const email = String(formData.get("email") ?? "").trim();

  const saisie = schemaConnexion.safeParse({
    email,
    password: formData.get("password"),
  });
  if (!saisie.success) {
    return { erreur: "Saisis ton email et ton mot de passe.", email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(saisie.data);

  if (error) {
    // 400 = identifiants refusés. Même message que l'email ou le mot de passe
    // soit faux : on ne dit pas à un inconnu quels comptes existent.
    if (error.status === 400) {
      return { erreur: "Email ou mot de passe incorrect.", email };
    }
    // Autre cas (réseau, trop de tentatives…) : ce n'est pas la faute de la saisie
    return {
      erreur: "Connexion impossible pour le moment. Réessaie dans un instant.",
      email,
    };
  }

  // Connecté : la session est dans les cookies, on part vers la liste des matchs
  redirect("/matchs");
}
