# Design system — Carnet de stats

Direction visuelle : **« Scoreboard »**. Fond sombre, très grands chiffres,
un accent jaune, typographie condensée façon tableau d'affichage. Les stats
écrasent visuellement tout le reste.

Contexte d'usage : le coach saisit le soir en rentrant du match, souvent sur
téléphone, et veut aller vite. L'écran de référence est donc un téléphone de
375 px de large.

## D'où viennent ces choix

Recherche faite avec la skill ui-ux-pro-max (`--design-system`,
`--density 8`, `--motion 2`), complétée par des recherches ciblées.

| Élément | Source |
|---|---|
| Style « Data-Dense Dashboard » | Recherche `--design-system` |
| Palette de couleurs | Base de couleurs de la skill : palette « Earth Observation / Satellite Imagery Viewer » (fond gris très sombre neutre + jaune #FBBF24). Seule palette sombre de la base avec un jaune d'accent. Son bleu principal est remplacé par son jaune, pour respecter la direction Scoreboard. |
| Couleur de bordure des champs (#71717A) | Ajout manuel : la bordure de la palette (#2E333D) n'atteint pas 3:1, trop faible pour délimiter un champ |
| Typographie Barlow Condensed + Barlow | Recherche typographie (« Sports/Fitness ») |
| Échelle d'espacement | Réglage `--density 8` (échelle dense de 8 à 32 px) |
| Labels visibles, 8 px entre cibles, `inputmode` | Recommandations UX de la skill |
| Tokens en variables CSS mappées par `@theme inline` | Recommandations shadcn de la skill |
| Arrondis | Choix manuel, la skill ne donne pas de valeur |
| Chiffres tabulaires | Choix manuel, la skill n'a pas de règle sur ce point |

Les deux premières palettes proposées par la recherche (rouge sur fond
clair, bleu sur fond clair) ont été écartées : elles sont claires et ne
correspondent pas à la direction Scoreboard.

## Couleurs

L'app n'a qu'un thème, sombre. Les noms sont ceux des variables de
shadcn/ui, pour que les composants par défaut les utilisent sans
modification.

| Nom | Valeur | Rôle |
|---|---|---|
| `background` | `#111318` | Fond de toutes les pages |
| `foreground` | `#E5E7EB` | Texte principal |
| `card` | `#1A1D24` | Fond des cartes et des tuiles de stat |
| `card-foreground` | `#E5E7EB` | Texte dans les cartes |
| `popover` | `#1A1D24` | Fond des menus déroulants |
| `popover-foreground` | `#E5E7EB` | Texte des menus déroulants |
| `primary` | `#FBBF24` | Accent jaune : bouton principal, chiffres des stats, focus |
| `primary-foreground` | `#111318` | Texte posé sur le jaune |
| `secondary` | `#23272F` | Fond des boutons secondaires |
| `secondary-foreground` | `#E5E7EB` | Texte des boutons secondaires |
| `muted` | `#23272F` | Fonds discrets : en-tête de tableau, survol de ligne |
| `muted-foreground` | `#A1A1AA` | Texte secondaire : labels, dates, unités |
| `accent` | `#23272F` | Fond au survol (convention shadcn, ce n'est pas le jaune) |
| `accent-foreground` | `#E5E7EB` | Texte au survol |
| `destructive` | `#F87171` | Erreurs de saisie, suppression |
| `border` | `#2E333D` | Séparateurs entre cartes et lignes de tableau (décoratif) |
| `input` | `#71717A` | Bordure des champs de formulaire |
| `ring` | `#FBBF24` | Contour de focus clavier |

### Contrastes vérifiés

Calculés avec la formule WCAG 2.1. Minimum exigé : 4.5:1 pour le texte,
3:1 pour les bordures de champs et le focus.

| Paire | Ratio | Exigence |
|---|---|---|
| Texte principal sur fond | 15.01:1 | 4.5:1 ✅ |
| Texte principal sur carte | 13.62:1 | 4.5:1 ✅ |
| Texte secondaire `#A1A1AA` sur fond | 7.25:1 | 4.5:1 ✅ |
| Texte secondaire sur carte | 6.58:1 | 4.5:1 ✅ |
| Texte secondaire sur `muted` | 5.84:1 | 4.5:1 ✅ |
| Jaune sur fond | 11.13:1 | 4.5:1 ✅ |
| Jaune sur carte | 10.10:1 | 4.5:1 ✅ |
| Texte `#111318` sur bouton jaune | 11.13:1 | 4.5:1 ✅ |
| Erreur `#F87171` sur fond | 6.72:1 | 4.5:1 ✅ |
| Erreur sur carte | 6.10:1 | 4.5:1 ✅ |
| Bordure de champ `#71717A` sur carte | 3.49:1 | 3:1 ✅ |
| Bordure de champ sur fond | 3.84:1 | 3:1 ✅ |
| Bordure décorative `#2E333D` sur fond | 1.47:1 | aucune : jamais seule pour délimiter un élément cliquable |

Pas de gris sur gris : le texte secondaire est toujours `#A1A1AA`, jamais
une couleur plus sombre.

## Typographie

| Usage | Police | Graisse |
|---|---|---|
| Chiffres des stats, titres | Barlow Condensed | 600 ou 700 |
| Texte courant, labels, boutons | Barlow | 400 et 500 |

Chargement avec `next/font/google` (Barlow Condensed et Barlow), qui expose
deux variables CSS reliées aux familles `font-heading` (alias
`font-display`) et `font-sans`.

| Rôle | Taille | Police | Exemple |
|---|---|---|---|
| Chiffre de tuile de stat | 48 px (`text-5xl`) | Barlow Condensed 700 | 18.5 |
| Titre de page | 30 px (`text-3xl`) | Barlow Condensed 600, majuscules | MES STATS |
| Titre de carte | 20 px (`text-xl`) | Barlow Condensed 600 | 12/10 vs Lyon |
| Chiffre de tableau | 18 px (`text-lg`) | Barlow Condensed 600 | 14 |
| Texte courant | 16 px (`text-base`) | Barlow 400 | |
| Label, date | 14 px (`text-sm`) | Barlow 500 | Points |

Règles :
- **Tous les chiffres sont tabulaires** : classe Tailwind `tabular-nums`
  (`font-variant-numeric: tabular-nums`). Chaque chiffre a la même largeur,
  donc les colonnes de stats s'alignent. À vérifier sur le premier écran
  avec Barlow Condensed : si les colonnes ne s'alignent pas, la police ne
  fournit pas de chiffres tabulaires et il faudra en changer.
- Texte courant jamais en dessous de 16 px, sinon iOS zoome sur le champ au
  moment de la saisie.
- Hauteur de ligne 1.5 pour le texte courant, 1 pour les gros chiffres.

## Échelle d'espacement

Échelle dense (réglage `--density 8`) : de 4 à 32 px, en classes Tailwind
standard. Pas de token personnalisé.

| Valeur | Classe Tailwind | Usage |
|---|---|---|
| 4 px | `1` | Écart entre un chiffre et son unité |
| 8 px | `2` | Écart minimum entre deux cibles tactiles (dont les champs d'une ligne de saisie), entre un label et son champ |
| 12 px | `3` | Padding des cartes compactes |
| 16 px | `4` | Marge latérale de page sur téléphone, padding des cartes |
| 24 px | `6` | Écart entre deux cartes ou deux sections |
| 32 px | `8` | Écart sous le titre de page |

## Arrondis

Peu d'arrondi, pour rappeler les angles nets d'un tableau d'affichage.

| Élément | Valeur |
|---|---|
| Variable shadcn `--radius` | `0.25rem` (4 px) |
| Boutons, champs, badges | 4 px |
| Cartes, tuiles de stat | 6 px |

## Cibles tactiles

- **Taille minimum 44 × 44 px** pour tout ce qui se touche : boutons,
  champs, lignes cliquables, liens de la barre de navigation.
- **Au moins 8 px entre deux cibles.**
- Les composants shadcn par défaut font 36 px de haut (`h-9`). On ajoute
  `h-11` (44 px) au bouton et au champ. C'est le seul réglage de taille.

## Composants de base

Tous viennent de shadcn/ui sans réécriture. Les différences se limitent aux
couleurs (variables ci-dessus) et à quelques classes Tailwind.

### Bouton (`Button`)
- **Principal** (`variant="default"`) : fond jaune, texte `#111318`,
  Barlow 500, hauteur 44 px (`h-11`). Un seul par écran : Enregistrer,
  Se connecter, Nouveau match.
- **Secondaire** (`variant="secondary"`) : fond `#23272F`, texte clair.
- **Discret** (`variant="ghost"`) : sans fond, pour les liens de navigation et
  Déconnexion.
- **Suppression** (`variant="destructive"`) : texte `#F87171`, pour Supprimer
  le match et sa confirmation.
- **Contour** (`variant="outline"`) : les boutons − et + de la saisie.
- Pendant l'envoi : bouton désactivé, texte « Enregistrement… »,
  « Connexion… » ou « Suppression… », pour éviter le double envoi.
- Focus clavier : contour jaune `ring`, jamais supprimé.

### Carte (`Card`)
- Fond `#1A1D24`, bordure `#2E333D`, arrondi 6 px, padding 16 px.
- Utilisée pour un match dans la liste (date + adversaire), un joueur dans
  l'écran Équipe, la saisie d'un joueur et les tuiles de stat.
- Une carte cliquable entière fait au moins 44 px de haut.
- Carte cliquable (liste des matchs) : au survol, au focus clavier et à la
  pression, fond `accent` et contour jaune. À la pression, elle rétrécit aussi
  légèrement (`scale-99`, 150 ms) : au doigt, le survol n'existe pas. Seul ce
  rétrécissement est animé, et il disparaît avec `prefers-reduced-motion`.
- Pour un joueur, chaque carte de match porte sa ligne (« 12 points ·
  5 rebonds · 3 passes ») ou le badge « Pas joué ».

### Champ de formulaire (`Label` + `Input`)
- **Label toujours visible au-dessus du champ**, en Barlow 500 14 px,
  couleur `#A1A1AA`. Jamais de placeholder seul.
- Champ : fond `#111318`, bordure `#71717A`, hauteur 44 px (`h-11`),
  texte 16 px minimum.
- Champs de stats : `type="text"`, `inputMode="numeric"`, valeur en Barlow
  Condensed 600 `tabular-nums`, centrée, avec du padding. Pas de
  `type="number"` : une saisie invalide y est lue comme un champ vide, ce qui
  effacerait la ligne du joueur. Un bouton − et un bouton + encadrent le
  champ.
- Erreur : message en `#F87171` juste sous le champ, jamais seulement en
  haut du formulaire, et jamais indiquée par la couleur seule.

**Formulaire de saisie des stats** (détail d'un match, côté coach) : une
carte par joueur, avec son nom en titre, puis une ligne par stat : label
visible à gauche, bouton −, champ et bouton + à droite. Un tableau ne tient
pas à 375 px : trois fois − champ + dépasse la largeur de l'écran. Champs de
64 px × 44 px, boutons de 44 px × 44 px avec bordure `input`, séparés de
8 px. Chaque champ porte un `aria-label` complet (« Points : Marie
Laurent »), chaque bouton aussi (« Ajouter un point à Marie Laurent »). Les
boutons sont hors de l'ordre de tabulation : au clavier, on passe de champ en
champ et on tape la valeur. Un bouton ne vide jamais un champ : depuis un
champ vide, + donne 1 et − est désactivé. Un seul bouton Enregistrer sous les
cartes.

### Tableau de données (`Table`)
- En-tête : fond `muted`, texte `#A1A1AA` en Barlow 500 16 px, majuscules.
- Lignes séparées par `#2E333D`, hauteur de ligne au moins 44 px.
- Colonnes chiffrées : Barlow Condensed 600, `tabular-nums`, alignées à
  droite.
- Utilisé pour le détail match par match sur la fiche joueur et sur Mes
  stats. Sur téléphone, garder au plus quatre colonnes : Match, Pts, Reb, Pd.

### Badge (`Badge`)
- Fond `#23272F`, texte clair, arrondi 4 px, Barlow 500 14 px.
- Usage : « Pas joué ». Ce n'est pas une cible tactile.

### Tuile de stat (`Card` avec une mise en forme dédiée)
- C'est l'élément qui écrase visuellement tout le reste.
- Fond `#1A1D24`, arrondi 6 px, padding 16 px en hauteur ; sur les côtés
  8 px sur téléphone, 16 px au-delà.
- Label en haut : Barlow 500 14 px, majuscules, `#A1A1AA` (« POINTS »).
- Valeur : Barlow Condensed 700, 48 px, jaune `#FBBF24`, `tabular-nums`.
- Sous-valeur facultative : moyenne par match, Barlow 400 14 px,
  `#A1A1AA` (« 12.3 / match »).
- Fiche joueur et Mes stats : une rangée de trois tuiles (points,
  rebonds, passes) en grille, avec 8 px d'écart. Le nombre de matchs joués
  est affiché au-dessus.
- Détail d'un match, côté joueur : la même rangée, sans sous-valeur.

## Mouvement

Réglage `--motion 2` : quasiment aucune animation. Seulement les
transitions de couleur au survol et au focus (150 à 200 ms) fournies par
shadcn, le léger rétrécissement d'une carte cliquable à la pression, le
décalage de 1 px d'un bouton pressé et l'ouverture en fondu du dialogue de
suppression (100 ms). Pas d'animation au défilement. `prefers-reduced-motion` est respecté.

## Icônes

lucide-react uniquement, jamais d'emoji. Toute icône seule dans un bouton
a un `aria-label`.
