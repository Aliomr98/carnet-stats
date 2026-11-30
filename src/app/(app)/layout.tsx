import { Suspense } from "react";
import { Navigation } from "@/components/navigation";

// Layout commun aux écrans connectés. Le groupe (app) n'apparaît pas dans
// l'URL : il sert seulement à partager la navigation, sans toucher à /login.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b">
        <div className="mx-auto w-full max-w-2xl px-4 py-2">
          {/* Le rôle dépend des cookies : la barre arrive en streaming.
              Le bloc vide garde sa hauteur pour que la page ne saute pas. */}
          <Suspense fallback={<div className="h-11" />}>
            <Navigation />
          </Suspense>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-4 py-6">{children}</main>
    </>
  );
}
