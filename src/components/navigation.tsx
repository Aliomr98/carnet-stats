import Link from "next/link";
import { seDeconnecter } from "@/app/(app)/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { lireRole, type Role } from "@/lib/profil";
import { cn } from "@/lib/utils";

// Liens de la barre de navigation selon le rôle (docs/ecrans.md)
const liens: Record<Role, { href: string; libelle: string }[]> = {
  coach: [
    { href: "/matchs", libelle: "Matchs" },
    { href: "/equipe", libelle: "Équipe" },
  ],
  player: [
    { href: "/matchs", libelle: "Matchs" },
    { href: "/mes-stats", libelle: "Mes stats" },
  ],
};

export async function Navigation() {
  const role = await lireRole();

  return (
    <nav aria-label="Navigation principale" className="flex items-center gap-2">
      {liens[role].map(({ href, libelle }) => (
        <Link
          key={href}
          href={href}
          className={cn(buttonVariants({ variant: "ghost" }), "h-11 text-base")}
        >
          {libelle}
        </Link>
      ))}

      {/* Un simple formulaire suffit : la déconnexion marche sans "use client" */}
      <form action={seDeconnecter} className="ml-auto">
        <Button type="submit" variant="ghost" className="h-11 text-base">
          Déconnexion
        </Button>
      </form>
    </nav>
  );
}
