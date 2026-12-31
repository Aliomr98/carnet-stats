import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Proxy (ancien « middleware », renommé dans Next.js 16) : s'exécute avant
// chaque page. Il rafraîchit la session Supabase et renvoie vers /login
// tout visiteur non connecté. C'est du confort : la RLS reste le rempart.
export async function proxy(request: NextRequest) {
  // Démo publique : /demo et ses sous-pages seulement (pas /demonstration).
  // On sort avant de créer le client Supabase : la démo n'en appelle aucun.
  const chemin = request.nextUrl.pathname;
  if (chemin === "/demo" || chemin.startsWith("/demo/")) {
    return NextResponse.next();
  }

  // Réponse par défaut : on laisse passer la requête
  let response = NextResponse.next({ request });
  // En-têtes anti-cache de Supabase, à reporter aussi sur une redirection
  let enTetesSession: Record<string, string> = {};

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // La session est lue dans les cookies de la requête
        getAll() {
          return request.cookies.getAll();
        },
        // Session rafraîchie : on met les nouveaux cookies sur la requête
        // (pour les pages rendues ensuite) et sur la réponse (pour le navigateur)
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          // En-têtes anti-cache fournis par Supabase : une réponse qui pose
          // un cookie de session ne doit jamais être servie à quelqu'un d'autre
          enTetesSession = headers;
          Object.entries(headers).forEach(([key, value]) =>
            response.headers.set(key, value),
          );
        },
      },
    },
  );

  // Vérifie le jeton de session et le rafraîchit si besoin.
  // getClaims() vérifie la signature du jeton, contrairement à getSession().
  const { data } = await supabase.auth.getClaims();
  const connecte = data?.claims != null;

  // Visiteur non connecté qui demande autre chose que /login : redirection
  if (!connecte && request.nextUrl.pathname !== "/login") {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Déjà connecté et qui ouvre /login : direction la liste des matchs.
  // GET seulement, pour laisser passer l'envoi du formulaire (POST).
  if (
    connecte &&
    request.method === "GET" &&
    request.nextUrl.pathname === "/login"
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/matchs";
    const redirection = NextResponse.redirect(url);
    // Nouvelle réponse : sans ce report, une session rafraîchie à l'instant
    // serait perdue et la personne finirait déconnectée
    response.cookies
      .getAll()
      .forEach((cookie) => redirection.cookies.set(cookie));
    Object.entries(enTetesSession).forEach(([key, value]) =>
      redirection.headers.set(key, value),
    );
    return redirection;
  }

  return response;
}

// Le proxy ne tourne pas sur les fichiers statiques ni sur les images,
// sinon la page /login elle-même ne pourrait pas charger son CSS
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
