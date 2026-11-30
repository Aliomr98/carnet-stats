import { createBrowserClient } from "@supabase/ssr";

// Client Supabase pour le navigateur (composants "use client").
// Il utilise la clé anon : ce qu'il peut lire ou écrire est limité par la RLS.
// Sans options de cookies, il lit et écrit la session via document.cookie.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
