import { TuileStat } from "@/components/tuile-stat";
import { createClient } from "@/lib/supabase/server";

// La ligne de la personne connectée, en lecture seule
export async function VueJoueur({ matchId }: { matchId: number }) {
  const supabase = await createClient();

  // SELECT points, rebounds, assists FROM stats WHERE match_id = <matchId>
  // Pas de filtre sur player_id : la policy stats_select_coach_ou_proprietaire
  // ne renvoie à un joueur que sa propre ligne.
  const { data: ligne, error } = await supabase
    .from("stats")
    .select("points, rebounds, assists")
    .eq("match_id", matchId)
    .maybeSingle();

  if (error) {
    return (
      <p role="alert" className="text-destructive">
        Impossible de charger tes stats. Réessaie dans un instant.
      </p>
    );
  }

  // Pas de ligne = n'a pas joué (docs/modele.md)
  if (!ligne) {
    return (
      <p className="text-muted-foreground">Tu n&apos;as pas joué ce match.</p>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      <TuileStat libelle="Points" valeur={ligne.points} />
      <TuileStat libelle="Rebonds" valeur={ligne.rebounds} />
      <TuileStat libelle="Passes" valeur={ligne.assists} />
    </div>
  );
}
