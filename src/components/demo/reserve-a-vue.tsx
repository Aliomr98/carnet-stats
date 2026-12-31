import type { Vue } from "./demo-provider";

// Écran ouvert par son adresse alors que l'autre vue est choisie : dans la
// vraie app, une redirection ferait ce travail
export function ReserveAVue({ vue }: { vue: Vue }) {
  return (
    <p className="text-muted-foreground">
      Cet écran est réservé à la vue {vue}. Change de vue avec les boutons en
      haut de la page.
    </p>
  );
}
