import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Connexion — Carnet de stats",
};

// Écran de connexion (docs/ecrans.md) : le seul accessible sans compte.
// Pas d'inscription ni de mot de passe oublié : les comptes sont créés à la main.
export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-sm px-4 pt-16">
      <h1 className="font-heading text-5xl leading-none font-bold text-primary uppercase">
        Carnet
        <br />
        de stats
      </h1>
      <p className="mt-3 text-muted-foreground">
        Connecte-toi pour accéder à tes stats.
      </p>

      <div className="mt-8">
        <LoginForm />
      </div>
    </main>
  );
}
