import type { Metadata } from "next";
import { BandeauDemo } from "@/components/demo/bandeau-demo";
import { DemoProvider } from "@/components/demo/demo-provider";
import { NavigationDemo } from "@/components/demo/navigation-demo";

export const metadata: Metadata = {
  title: "Démo — Carnet de stats",
};

// Layout de la démo publique : hors du groupe (app), donc sans la vraie
// navigation ni aucun appel à Supabase. Le DemoProvider garde l'état de la
// démo d'une page à l'autre.
export default function DemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DemoProvider>
      <BandeauDemo />
      <header className="border-b">
        <div className="mx-auto w-full max-w-2xl px-4 py-2">
          <NavigationDemo />
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-4 py-6">{children}</main>
    </DemoProvider>
  );
}
