import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { lireRole } from "@/lib/profil";
import { NouveauMatchForm } from "./nouveau-match-form";

export const metadata: Metadata = {
  title: "Nouveau match — Carnet de stats",
};

export default function NouveauMatchPage() {
  return (
    <>
      <h1 className="mb-8 font-heading text-3xl font-semibold uppercase">
        Nouveau match
      </h1>

      <Suspense fallback={<p className="text-muted-foreground">Chargement…</p>}>
        <FormulaireCoach />
      </Suspense>
    </>
  );
}

// Redirection de confort (docs/ecrans.md) : un joueur n'a rien à faire ici.
// Elle ne protège pas les données : c'est le rôle de la RLS.
async function FormulaireCoach() {
  const role = await lireRole();
  if (role !== "coach") {
    redirect("/matchs");
  }

  return <NouveauMatchForm />;
}
