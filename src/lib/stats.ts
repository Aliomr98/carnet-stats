// Une ligne de la vue stats_joueurs (supabase/migrations/0004_vues_stats.sql)
export type StatsJoueur = {
  player_id: string;
  firstname: string | null;
  lastname: string | null;
  email: string;
  matchs_joues: number;
  total_points: number;
  total_rebounds: number;
  total_assists: number;
  // null sans match joué : une moyenne de zéro match n'existe pas
  moyenne_points: number | null;
  moyenne_rebounds: number | null;
  moyenne_assists: number | null;
};

// Prénom et nom peuvent être vides en base : à défaut, l'email
export function nomJoueur({
  firstname,
  lastname,
  email,
}: Pick<StatsJoueur, "firstname" | "lastname" | "email">) {
  return [firstname, lastname].filter(Boolean).join(" ") || email;
}

// Toujours une décimale, avec la virgule française : 12 devient « 12,0 »
const formatDecimal = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatMoyenne(moyenne: number | null) {
  return moyenne === null ? "—" : formatDecimal.format(moyenne);
}

export function libelleMatchsJoues(nombre: number) {
  return nombre > 1 ? "matchs joués" : "match joué";
}
