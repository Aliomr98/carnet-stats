import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Un match ou un joueur de la démo qui n'existe pas
export default function DemoNotFound() {
  return (
    <>
      <h1 className="mb-4 font-heading text-3xl font-semibold uppercase">
        Page introuvable
      </h1>
      <Link
        href="/demo"
        className={cn(buttonVariants(), "h-11 w-full text-base")}
      >
        Retour à la démo
      </Link>
    </>
  );
}
