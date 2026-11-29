# Socialeg — Design System & Identité Visuelle

> Référentiel graphique, chromatique et d'accessibilité de **Socialeg**, plateforme indépendante d'information juridique consacrée au droit social de la République de Côte d'Ivoire (droit du travail et droit de la prévoyance sociale).

---

## 1. Principes directeurs

L'interface de Socialeg repose sur un équilibre entre **autorité institutionnelle** (portail juridique de référence) et **sobriété documentaire contemporaine** :

- **Crédibilité et neutralité** : hiérarchie lisible, surfaces majoritairement blanches et neutres, absence de fioritures décoratives.
- **Rigueur documentaire** : séparation nette entre texte normatif, synthèse éditoriale et métadonnées de traçabilité.
- **Lisibilité prolongée** : association typographique éditoriale (*Source Serif 4* pour les titres et le texte juridique, *Source Sans 3* pour l'interface, *IBM Plex Mono* pour les références et données tabulaires).
- **Accessibilité WCAG 2.2 AA** : contrastes vérifiés ($\ge 4{,}5:1$ pour les textes courants, $\ge 3:1$ pour les grands titres et composants UI), navigation clavier complète et indicateurs `focus-visible` explicites.

---

## 2. Palette chromatique officielle (Tokens centralisés)

Tous les tokens chromatiques sont centralisés dans `src/index.css` via la directive Tailwind CSS v4 `@theme` et exposés sous forme de variables CSS sémantiques. **Aucune valeur hexadécimale ne doit être dispersée directement dans les composants React.**

### 2.1 Tokens principaux

| Token sémantique | Variable CSS (`src/index.css`) | Hex | Rôle principal |
| :--- | :--- | :--- | :--- |
| **Primary** | `--color-primary` | `#173F35` | Identité institutionnelle, bandeau supérieur, logo, boutons d'action principaux, texte actif, flèches directionnelles et filets de section |
| **Primary Hover** | `--color-primary-hover` | `#245B4B` | Survol des boutons primaires et liens institutionnels |
| **Primary Subtle** | `--color-primary-subtle` | `#E8F0EC` | Fond de l'élément actif de navigation, bouton *Espace personnel*, boutons secondaires, surlignages de recherche |
| **Primary Subtle Hover** | `--color-primary-subtle-hover` | `#D7E5DE` | Survol des boutons et surfaces en vert pâle `#E8F0EC` |
| **Background (Surface)** | `--color-surface` | `#FFFFFF` | Surface dominante de lecture et d'en-tête |
| **Background Secondary** | `--color-surface-secondary` | `#F5F6F3` | Gris naturel légèrement teinté de vert : bande de recherche, panneaux secondaires, encadrés de parcours, pied de page |
| **Accent** | `--color-accent` | `#B88A50` | Signature identitaire ocre doré (point final du logo `socialeg.` exclusivement et rares accents visuels discrets) |
| **Foreground** | `--color-foreground` | `#192421` | Titres, textes principaux et liens ordinaires de navigation |
| **Muted Foreground** | `--color-muted-foreground` | `#56635D` | Textes secondaires, descriptions de corpus, métadonnées, placeholders |
| **Border** | `--color-border` | `#E6EBE7` | Filets discrets (1 px) et séparateurs doux |
| **Border Subtle** | `--color-border-subtle` | `#EFF2EF` | Séparateurs internes ultra-légers (tableaux, barres d'outils, menus) |
| **Surface Hover** | `--color-surface-hover` | `#EEF2EE` | Voile d'état au survol des cartes tonales et lignes interactives |

### 2.2 Palette fonctionnelle (états juridiques & système)

Ces tokens sont dédiés aux statuts juridiques (*En vigueur*, *Modifié*, *Abrogé*, *Différé*), aux transitions du workflow éditorial, aux comparaisons différentielles (`<ins>`/`<del>`) et aux messages d'alerte :

| État | Texte (`--color-status-*`) | Fond léger (`--color-status-*-subtle`) | Usage |
| :--- | :--- | :--- | :--- |
| **Succès / En vigueur** | `#1F5C42` | `#EAF4EE` | Texte en vigueur, validation juridique, passages ajoutés en comparaison |
| **Avertissement / Modifié** | `#8A5A19` | `#FBF5EA` | Texte modifié, import en attente, avertissements anti-doublon |
| **Erreur / Abrogé** | `#9B2C2C` | `#FDF2F2` | Texte abrogé, signalement d'anomalie, suppression, passages supprimés |
| **Information / Vérification** | `#1D4E73` | `#EEF5FA` | Entrée en vigueur différée, statut « En vérification » |

### 2.3 Répartition chromatique indicative

- **~65 %** de blanc (`#FFFFFF`) : confort de lecture documentaire.
- **~25 %** de surfaces neutres légèrement teintées (`#F5F6F3`) : structuration des zones secondaires et de recherche.
- **~8 %** de vert institutionnel (`#173F35` / `#E8F0EC`) : repères d'identité, navigation active et actions clés.
- **$\le 2\,\%$** d'ocre doré (`#B88A50`) : signature exclusive du point final du logo `socialeg.`. Ne jamais l'utiliser pour du texte courant.

---

## 3. Vérification de contraste WCAG 2.2 AA

Tous les couples texte/fond utilisés dans l'application dépassent les seuils WCAG 2.2 AA ($\ge 4{,}5:1$ pour le texte courant, $\ge 3{,}0:1$ pour les grands textes et éléments graphiques) :

| Couple Premier plan / Arrière-plan | Ratio mesuré | Conformité |
| :--- | :---: | :--- |
| `#192421` (Foreground) sur `#FFFFFF` | **15,96 : 1** | AAA / AA |
| `#192421` (Foreground) sur `#F5F6F3` | **14,71 : 1** | AAA / AA |
| `#192421` (Foreground) sur `#E8F0EC` | **13,76 : 1** | AAA / AA |
| `#173F35` (Primary) sur `#FFFFFF` | **11,67 : 1** | AAA / AA |
| `#173F35` (Primary) sur `#F5F6F3` | **10,76 : 1** | AAA / AA |
| `#173F35` (Primary) sur `#E8F0EC` | **10,07 : 1** | AAA / AA |
| `#173F35` (Primary) sur `#D7E5DE` | **8,98 : 1** | AAA / AA |
| `#FFFFFF` sur `#245B4B` (Primary Hover) | **7,86 : 1** | AAA / AA |
| `#56635D` (Muted) sur `#FFFFFF` | **6,29 : 1** | AA |
| `#56635D` (Muted) sur `#F5F6F3` | **5,80 : 1** | AA |
| `#56635D` (Muted) sur `#E8F0EC` | **5,42 : 1** | AA |
| `#1F5C42` (Success) sur `#EAF4EE` | **7,14 : 1** | AAA / AA |
| `#8A5A19` (Warning) sur `#FBF5EA` | **5,44 : 1** | AA |
| `#9B2C2C` (Danger) sur `#FDF2F2` | **6,87 : 1** | AA |
| `#1D4E73` (Info) sur `#EEF5FA` | **7,98 : 1** | AAA / AA |
| `#B88A50` (Accent) sur `#FFFFFF` | **3,09 : 1** | Conforme marque / UI uniquement (interdit en texte courant) |

---

## 4. Typographie, rayons et états interactifs

### 4.1 Familles typographiques
- **Titres & prose normative (`.legal-prose`)** : `Source Serif 4`, Georgia, serif.
- **Interface, navigation & métadonnées** : `Source Sans 3`, sans-serif.
- **Références légales, dates et tableaux** : `IBM Plex Mono` + `tabular-nums`.

### 4.2 Surfaces sans bordures marquées & élévation (Google Workspace / Material 3)

Afin d'offrir une expérience contemporaine inspirée de Google Drive et Google Colab tout en préservant l'autorité institutionnelle de Socialeg, les cartes reposent sur la **hiérarchie tonale** et des **ombres ambiantes multicouches** plutôt que sur des cadres 1 px marqués :

| Classe (`src/index.css`) | Comportement visuel & transition | Usage type |
| :--- | :--- | :--- |
| `.g-card` | Surface tonale `#F5F6F3` sans bordure, `rounded-2xl` | Encadrés informatifs, panneaux latéraux de métadonnées, blocs « Employeurs / Salariés » |
| `.g-card-interactive` | `.g-card` qui s'éclaire en blanc avec élévation `--shadow-m3-2` et légère levée (`-1.5px`) au survol | Cartes de corpus juridiques, listes de lois, jurisprudence, conventions, actualités, glossaire |
| `.g-card-elevated` | Carte blanche flottante sans bordure marquée (`--shadow-m3-1`) | Tableaux de données du back-office, résultats de recherche, formulaires structurés |
| `.g-card-elevated-interactive` | `.g-card-elevated` avec élévation `--shadow-m3-2` et micro-levée au survol | Cartes KPI cliquables, fiches de code, résultats interactifs |
| `.g-row` | Ligne sans bordure avec voile tonal `#EEF2EE` au survol | Actualités rapides, index thématiques, items de menus déroulants, résultats Cmd+K |
| `.g-search-surface` | Barre de recherche flottante (`--shadow-m3-search`) s'intensifiant au survol et au focus | Moteur de recherche principal |
| `.g-menu` | Surface flottante élevée (`--shadow-m3-3`) avec apparition décélérée | Menu *Corpus juridique*, popovers de filtres, modales et palette Spotlight |
| `.g-btn-primary` / `.g-btn-tonal` | Boutons Material 3 avec micro-élévation et compression tactile (`scale(0.985)`) | Actions primaires (`#173F35`) et tonales (`#E8F0EC`) |

### 4.3 Courbes de mouvement & accessibilité (`prefers-reduced-motion`)
- **Transition standard** : `--ease-m3-standard: cubic-bezier(0.2, 0, 0, 1)` (survols de cartes, boutons, lignes, liens).
- **Décélération d'entrée** : `--ease-m3-decelerate: cubic-bezier(0.05, 0.7, 0.1, 1)` (menus flottants, tiroirs, modales).
- **Clavier (`:focus-visible`)** : contour net `2px solid var(--color-primary)` avec `outline-offset: 2px`.
- **Réduction de mouvement** : toutes les translations et animations sont automatiquement neutralisées lorsque `prefers-reduced-motion: reduce` est actif.

---

## 5. Règles d'usage (À privilégier / À proscrire)

### À privilégier
- Utiliser exclusivement les classes sémantiques Tailwind liées aux tokens `@theme` et les primitives `.g-*` centralisées dans `src/index.css`.
- Privilégier le contraste tonal (`bg-surface-secondary` / `bg-white` + `--shadow-m3-*`) au lieu d'encadrer chaque carte par un trait de bordure foncé.
- Accompagner systématiquement tout code couleur d'état d'un libellé explicite (accessibilité daltonisme).

### À proscrire
- Ne jamais réintroduire de valeurs hexadécimales en dur dans les composants `.tsx`.
- Ne pas employer de dégradés typographiques, d'ombres portées décoratives lourdes ou colorées, ni de bordures épaisses autour des cartes.
- Ne pas employer l'ocre doré `#B88A50` sur des paragraphes, liens ou libellés informatifs.
