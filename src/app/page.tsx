import { redirect } from "next/navigation";

// Pas d'écran d'accueil : la liste des matchs en tient lieu (docs/ecrans.md).
// Un visiteur non connecté est déjà renvoyé vers /login par le proxy.
export default function Accueil() {
  redirect("/matchs");
}
