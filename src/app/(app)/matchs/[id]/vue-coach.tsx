import { createClient } from "@/lib/supabase/server";
import { FormulaireStats } from "./formulaire-stats";

type JoueurAvecStats = {
  id: string;
  firstname: string | null;
  lastname: string | null;
  email: string;
  // 0 ou 1 élément : la contrainte UNIQUE (player_id, match_id) l'impose
  stats: { points: number; rebounds: number; assists: number }[];
};

// Charge toute l'équipe et les stats déjà saisies pour ce match
export async function VueCoach({ matchId }: { matchId: number }) {
  const supabase = await createClient();

  // SELECT p.id, p.firstname, p.lastname, p.email,
  //        s.points, s.rebounds, s.assists
  // FROM profiles p
  // LEFT JOIN stats s ON s.player_id = p.id AND s.match_id = <matchId>
  // WHERE p.role = 'player'
  // ORDER BY p.lastname, p.firstname
  // Le filtre sur stats.match_id porte sur la jointure : un joueur sans ligne
  // reste dans la liste, avec un tableau stats vide.
  const { data, error } = await supabase
    .from("profiles")
    .select("id, firstname, lastname, email, stats(points, rebounds, assists)")
    .eq("role", "player")
    .eq("stats.match_id", matchId)
    .order("lastname")
    .order("firstname");

  // Pas de formulaire en cas d'erreur : des champs vides à tort effaceraient
  // les stats à l'enregistrement
  if (error) {
    return (
      <p role="alert" className="text-destructive">
        Impossible de charger les stats. Réessaie dans un instant.
      </p>
    );
  }

  const joueurs: JoueurAvecStats[] = data;

  if (joueurs.length === 0) {
    return (
      <p className="text-muted-foreground">
        Aucun joueur dans l&apos;équipe pour le moment.
      </p>
    );
  }

  const noms: Record<string, string> = {};
  for (const joueur of joueurs) {
    // Prénom et nom peuvent être vides en base : à défaut, l'email
    noms[joueur.id] =
      [joueur.firstname, joueur.lastname].filter(Boolean).join(" ") ||
      joueur.email;
  }

  // Valeurs de départ du formulaire : "" quand le joueur n'a pas de ligne
  const saisie = {
    joueurs: joueurs.map((joueur) => {
      const ligne = joueur.stats[0];
      return {
        player_id: joueur.id,
        points: ligne ? String(ligne.points) : "",
        rebounds: ligne ? String(ligne.rebounds) : "",
        assists: ligne ? String(ligne.assists) : "",
      };
    }),
  };

  // key : un formulaire distinct par match
  return (
    <FormulaireStats
      key={matchId}
      matchId={matchId}
      noms={noms}
      saisie={saisie}
    />
  );
}
