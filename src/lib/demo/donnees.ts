// Données fictives de la démo publique (/demo). Jamais de Supabase ici : tout
// est écrit à la main, pour que la démo soit identique à chaque visite.
import type { StatsJoueur } from "@/lib/stats";

export type LigneStats = { points: number; rebounds: number; assists: number };
export type Joueur = { id: string; firstname: string; lastname: string };
export type Match = { id: number; played_on: string; opponent: string };

// Les stats d'un match : id du match, puis id du joueur. Pas de ligne pour un
// joueur = il n'a pas joué (comme dans docs/modele.md).
export type StatsDemo = Record<number, Record<string, LigneStats>>;

// Une ligne de saisie, telle que tapée dans les champs : "" = rien
export type LigneSaisie = {
  player_id: string;
  points: string;
  rebounds: string;
  assists: string;
};

export const nomEquipe = "Les Hirondelles de Val-Rivière";

// Les vrais ids sont des uuid, et schemaStats les exige : ceux-ci en sont
function uuid(numero: number) {
  return `00000000-0000-4000-8000-${String(numero).padStart(12, "0")}`;
}

export const matchs: Match[] = [
  { id: 1, played_on: "2026-10-03", opponent: "Étoile de Montclair" },
  { id: 2, played_on: "2026-10-17", opponent: "AS Marais-Vert" },
  { id: 3, played_on: "2026-10-31", opponent: "Faucons de Rochebrune" },
  { id: 4, played_on: "2026-11-14", opponent: "BC Saint-Orme" },
  { id: 5, played_on: "2026-11-28", opponent: "Union Haute-Lande" },
  { id: 6, played_on: "2026-12-12", opponent: "Cormorans de Port-Argent" },
];

// points, rebonds, passes ; null = n'a pas joué
type Trio = [number, number, number] | null;

// Un joueur et ses stats, dans l'ordre des 6 matchs ci-dessus
const effectif: { joueur: Joueur; parMatch: Trio[] }[] = [
  {
    joueur: { id: uuid(1), firstname: "Léa", lastname: "Moreau" },
    parMatch: [[14, 3, 6], [18, 4, 7], null, [22, 5, 9], [16, 2, 8], [20, 4, 5]],
  },
  {
    joueur: { id: uuid(2), firstname: "Hugo", lastname: "Lefèvre" },
    parMatch: [[12, 8, 2], [9, 10, 1], [15, 9, 3], null, [11, 7, 2], [13, 11, 4]],
  },
  {
    joueur: { id: uuid(3), firstname: "Inès", lastname: "Bouchard" },
    parMatch: [[8, 4, 5], [11, 3, 6], [7, 5, 4], [10, 4, 5], [9, 3, 7], null],
  },
  {
    joueur: { id: uuid(4), firstname: "Noah", lastname: "Garnier" },
    parMatch: [[21, 6, 3], [17, 5, 2], [24, 7, 4], [19, 6, 3], [26, 8, 5], [22, 5, 3]],
  },
  {
    joueur: { id: uuid(5), firstname: "Camille", lastname: "Rolland" },
    parMatch: [[6, 9, 1], [8, 12, 2], [5, 10, 1], [7, 8, 0], null, [9, 11, 2]],
  },
  {
    joueur: { id: uuid(6), firstname: "Yanis", lastname: "Cherif" },
    parMatch: [[10, 2, 8], null, [13, 3, 10], [12, 2, 9], [15, 4, 11], [11, 3, 7]],
  },
  {
    joueur: { id: uuid(7), firstname: "Manon", lastname: "Dupuis" },
    parMatch: [[4, 5, 2], [6, 4, 3], [3, 6, 1], [5, 3, 2], [7, 5, 3], [4, 4, 2]],
  },
  {
    joueur: { id: uuid(8), firstname: "Théo", lastname: "Vasseur" },
    parMatch: [null, [14, 7, 3], [10, 6, 2], [16, 9, 4], [12, 8, 3], [18, 10, 5]],
  },
];

export const joueurs: Joueur[] = effectif.map((ligne) => ligne.joueur);

// La vue joueur montre toujours cette personne
export const JOUEUR_DEMO = joueurs[0];

// L'état de départ : se range par match, comme la table stats (match_id, player_id)
export const statsInitiales: StatsDemo = {};
matchs.forEach((match, rang) => {
  statsInitiales[match.id] = {};
  for (const { joueur, parMatch } of effectif) {
    const trio = parMatch[rang];
    if (trio) {
      const [points, rebounds, assists] = trio;
      statsInitiales[match.id][joueur.id] = { points, rebounds, assists };
    }
  }
});

// ORDER BY played_on DESC, id DESC
export const matchsRecents = [...matchs].sort(
  (a, b) => b.played_on.localeCompare(a.played_on) || b.id - a.id,
);

// ORDER BY lastname, firstname
export const joueursParNom = [...joueurs].sort(
  (a, b) =>
    a.lastname.localeCompare(b.lastname, "fr") ||
    a.firstname.localeCompare(b.firstname, "fr"),
);

// Ce que fait la vue SQL stats_joueurs : SUM et AVG sur les matchs joués.
// email vide : le nom du joueur n'a pas besoin de repli ici.
export function calculerStatsJoueur(
  joueur: Joueur,
  stats: StatsDemo,
): StatsJoueur {
  const lignes = matchs
    .map((match) => stats[match.id]?.[joueur.id])
    .filter((ligne) => ligne !== undefined);

  const somme = (cle: keyof LigneStats) =>
    lignes.reduce((total, ligne) => total + ligne[cle], 0);
  // Une moyenne de zéro match n'existe pas : null, comme dans la vue
  const moyenne = (cle: keyof LigneStats) =>
    lignes.length === 0 ? null : somme(cle) / lignes.length;

  return {
    player_id: joueur.id,
    firstname: joueur.firstname,
    lastname: joueur.lastname,
    email: "",
    matchs_joues: lignes.length,
    total_points: somme("points"),
    total_rebounds: somme("rebounds"),
    total_assists: somme("assists"),
    moyenne_points: moyenne("points"),
    moyenne_rebounds: moyenne("rebounds"),
    moyenne_assists: moyenne("assists"),
  };
}

// Les matchs joués par un joueur, du plus récent au plus ancien
export function matchsJoues(joueurId: string, stats: StatsDemo) {
  return matchsRecents.flatMap((match) => {
    const ligne = stats[match.id]?.[joueurId];
    return ligne ? [{ match, ligne }] : [];
  });
}

// Les champs du formulaire d'un match : "" quand le joueur n'a pas de ligne
export function saisieDepuisStats(
  stats: StatsDemo,
  matchId: number,
): { joueurs: LigneSaisie[] } {
  return {
    joueurs: joueursParNom.map((joueur) => {
      const ligne = stats[matchId]?.[joueur.id];
      return {
        player_id: joueur.id,
        points: ligne ? String(ligne.points) : "",
        rebounds: ligne ? String(ligne.rebounds) : "",
        assists: ligne ? String(ligne.assists) : "",
      };
    }),
  };
}

// Reprend la saisie d'un match, déjà validée par zod : trois champs vides =
// pas de ligne ; sinon un champ vide vaut 0. Renvoie un nouvel état.
export function appliquerSaisie(
  stats: StatsDemo,
  matchId: number,
  saisie: LigneSaisie[],
): StatsDemo {
  const ligneMatch = { ...stats[matchId] };

  for (const ligne of saisie) {
    const champs = [ligne.points, ligne.rebounds, ligne.assists].map((champ) =>
      champ.trim(),
    );
    if (champs.every((champ) => champ === "")) {
      delete ligneMatch[ligne.player_id];
    } else {
      ligneMatch[ligne.player_id] = {
        points: Number(champs[0]),
        rebounds: Number(champs[1]),
        assists: Number(champs[2]),
      };
    }
  }

  return { ...stats, [matchId]: ligneMatch };
}
