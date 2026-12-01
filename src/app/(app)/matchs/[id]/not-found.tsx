import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Affiché quand la page appelle notFound()
export default function MatchIntrouvable() {
  return (
    <>
      <h1 className="mb-2 font-heading text-3xl font-semibold uppercase">
        Match introuvable
      </h1>
      <p className="mb-8 text-muted-foreground">
        Ce match n&apos;existe pas ou a été supprimé.
      </p>
      <Link
        href="/matchs"
        className={cn(buttonVariants(), "h-11 w-full text-base")}
      >
        Retour aux matchs
      </Link>
    </>
  );
}
