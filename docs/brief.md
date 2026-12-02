# Brief — Carnet de stats

## Pour qui ?
Le coach d'une équipe de basket amateur, et les joueurs de son équipe.

## Quel problème ?
Les stats des joueurs sont notées sur papier ou pas du tout. Le coach n'arrive pas à suivre qui progresse, et les joueurs n'ont aucun retour sur leurs performances.
(Hypothèse à vérifier auprès d'un coach.)

## User stories (MVP)
- En tant que coach, je veux créer un match avec sa date et son adversaire, pour pouvoir y rattacher les stats de mes joueurs.
- En tant que coach ou joueur, je veux me connecter avec mon compte, pour accéder aux données qui me concernent.
- En tant que coach, je veux saisir les stats de chaque joueur sur un match, et les corriger en cas d'erreur, pour garder une trace fiable à la place du papier.
- En tant que coach, je veux consulter la fiche d'un joueur avec ses totaux et ses moyennes, pour voir qui progresse et qui stagne.
- En tant que joueur, je veux consulter mes propres stats, pour savoir si je progresse.

## Ce qu'on ne fait pas (pour l'instant)
- La saisie en direct pendant le match
- Les entraînements
- Plusieurs équipes ou plusieurs clubs
- Les graphiques et l'export
- Les photos de profil
- Les fautes et les minutes jouées

## Zones d'ombre
Ce qui n'est pas encore défini, ou qui est assumé en l'état.

- Les comptes sont créés à la main par l'administrateur : il n'y a pas
  d'inscription.
- La promotion en coach se fait à la main dans la base.
- Il n'y a pas de réinitialisation de mot de passe.
- Supprimer le profil d'un joueur qui quitte l'équipe supprime aussi ses
  stats, par cascade.
- Une seule équipe, et pas de notion de saison.
- Si deux onglets modifient le même match, le dernier enregistrement gagne.
- Une page introuvable répond avec le code HTTP 200, à cause du streaming.
- L'hypothèse de départ (les petits clubs notent les stats sur papier) reste
  à vérifier auprès d'un vrai coach.
