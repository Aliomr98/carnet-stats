import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Client Supabase pour le serveur (Server Components et Server Actions).
// À recréer à chaque requête : il dépend des cookies de l'utilisateur.
export async function createClient() {
  // cookies() est asynchrone depuis Next.js 15
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // Supabase lit la session dans les cookies de la requête
        getAll() {
          return cookieStore.getAll();
        },
        // Supabase écrit la session quand elle est rafraîchie
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Un Server Component n'a pas le droit d'écrire des cookies.
            // Ce n'est pas grave : le proxy rafraîchit déjà la session
            // à chaque requête, avant le rendu de la page.
          }
        },
      },
    },
  );
}
