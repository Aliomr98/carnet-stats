import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Affiché quand la page appelle notFound()
export default function JoueurIntrouvable() {
  return (
    <>
      <h1 className="mb-2 font-heading text-3xl font-semibold uppercase">
        Joueur introuvable
      </h1>
      <p className="mb-8 text-muted-foreground">
        Ce joueur n&apos;existe pas ou ne fait plus partie de l&apos;équipe.
      </p>
      <Link
        href="/equipe"
        className={cn(buttonVariants(), "h-11 w-full text-base")}
      >
        Retour à l&apos;équipe
      </Link>
    </>
  );
}
