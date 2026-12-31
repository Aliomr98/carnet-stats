# Écrans — Carnet de stats

## Les écrans

### Connexion — /login
On y voit : un champ email, un champ mot de passe, un bouton Se connecter.
On peut y faire : se connecter, ou ouvrir la démo (lien « Voir la démo sans
compte »). Avec la démo, seul écran accessible sans compte.

### Démo publique — /demo
Pour les visiteurs sans compte. Données inventées (une équipe, 8 joueurs,
6 matchs), rangées dans `src/lib/demo/donnees.ts` : la démo n'appelle jamais
Supabase. Un bandeau rappelle que rien n'est enregistré.
On y voit : un choix « Vue coach » / « Vue joueur ».
- Vue coach : la liste des matchs (/demo), le détail d'un match avec la saisie
  des stats (/demo/matchs/[id]), l'équipe (/demo/equipe) et la fiche d'un joueur
  (/demo/joueurs/[id]).
- Vue joueur : la liste des matchs avec ses stats et « Pas joué », le détail
  d'un match, et ses totaux, moyennes et détail par match (/demo/mes-stats), pour
  un joueur fixe.
On peut y faire : modifier des stats avec les boutons − et +. Les changements
suivent la navigation dans la démo et disparaissent au rechargement. Pas de
création ni de suppression de match.

### Liste des matchs — /matchs
Page d'accueil après connexion.
On y voit : les matchs de l'équipe, du plus récent au plus ancien, avec leur
date et leur adversaire. Le joueur voit en plus, sur chaque match, ses points,
rebonds et passes, ou « Pas joué ».
On peut y faire : ouvrir un match. Le coach voit en plus un bouton
Nouveau match.

### Nouveau match — /matchs/nouveau
On y voit : un champ date, un champ adversaire, un bouton Enregistrer.
On peut y faire : créer un match. Réservé au coach.

### Détail d'un match — /matchs/[id]
On y voit : la date et l'adversaire. Le coach voit ensuite une carte par
joueur de l'équipe, avec ses points, rebonds et passes (champs et boutons − et
+). Le joueur voit trois tuiles avec ses propres chiffres, ou « Tu n'as pas
joué ce match. »
On peut y faire : pour le coach, saisir ou corriger les stats de chaque
joueur et enregistrer, ou supprimer le match après confirmation. Pour le
joueur, consulter uniquement.
Un match qui n'existe pas affiche « Match introuvable ».

### Équipe — /equipe
On y voit : la liste des joueurs, triée par nom, avec pour chacun son nombre
de matchs joués, son total et sa moyenne de points.
On peut y faire : ouvrir la fiche d'un joueur. Réservé au coach.

### Fiche d'un joueur — /joueurs/[id]
On y voit : le nom du joueur, le nombre de matchs joués, ses totaux et ses
moyennes de points, rebonds et passes, puis le détail match par match. Sans
match joué, un message remplace les totaux et le détail. Un joueur qui
n'existe pas affiche « Joueur introuvable ».
On peut y faire : rien, écran de consultation. Réservé au coach.

### Mes stats — /mes-stats
Même contenu que la fiche d'un joueur, pour la personne connectée.
On y voit : son nombre de matchs joués, ses totaux, ses moyennes, et le
détail match par match.
On peut y faire : rien, écran de consultation.

## Les parcours

### Le coach saisit les stats après un match
Connexion → liste des matchs → Nouveau match → saisie de la date et de
l'adversaire → enregistrement → retour à la liste des matchs → clic sur le
match → saisie des stats de chaque joueur → enregistrement.

### Le coach suit la progression d'un joueur
Connexion → liste des matchs → Équipe → clic sur un joueur → fiche du joueur
avec ses totaux, ses moyennes et le détail match par match.

### Le joueur consulte ses stats
Connexion → liste des matchs → Mes stats → ses totaux, ses moyennes et le
détail match par match.

## Navigation et accès

La barre de navigation dépend du rôle :
- coach : Matchs, Équipe, Déconnexion
- joueur : Matchs, Mes stats, Déconnexion

Un visiteur non connecté qui ouvre n'importe quelle page est renvoyé vers
/login, sauf /demo et ses sous-pages.
La racine / renvoie vers /matchs.
Une personne déjà connectée qui ouvre /login est renvoyée vers /matchs.
Après la connexion, on arrive sur /matchs ; après la déconnexion, sur /login.
Un joueur qui tente d'ouvrir /equipe ou /joueurs/[id] est renvoyé vers
/mes-stats ; s'il tente d'ouvrir /matchs/nouveau, vers /matchs.
Un coach qui ouvre /mes-stats est renvoyé vers /equipe.
Ces redirections ne remplacent pas la RLS : elles rendent l'app agréable,
la base reste le vrai rempart.

## Ce qu'on ne fait pas dans les écrans
- Pas de page d'inscription : les comptes sont créés à la main dans Supabase.
  L'équipe est un groupe fermé, personne ne s'inscrit tout seul.
- Pas de mot de passe oublié.
- Pas d'écran pour ajouter un joueur à l'équipe : un joueur existe dès que
  son compte est créé.

## Notes
- Les totaux et les moyennes ne sont jamais stockés : ils sont calculés à
  l'affichage à partir des lignes de la table stats.
- La fiche d'un joueur et l'écran Mes stats affichent la même chose : le même
  composant sera réutilisé.
- Les droits d'accès à chaque écran sont décrits dans docs/securite.md.
