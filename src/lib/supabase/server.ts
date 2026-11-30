import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";

// Client Supabase pour le serveur (Server Components et Server Actions).
// À recréer à chaque requête : il dépend des cookies de l'utilisateur.
export async function createClient() {
  // cookies() est asynchrone depuis Next.js 15
  const cookieStore = await cookies();
  // Supabase lit l'heure courante pour savoir si la session a expiré.
  // connection() réserve ce code à une vraie requête : sans lui, Next.js
  // (cacheComponents) signale une erreur pendant le pré-rendu de la page.
  await connection();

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
