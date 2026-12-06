# SenangWebs Modals (SWM)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> Cette traduction a été réalisée avec une assistance automatique. Le [README en anglais](README.md) fait référence. Les exemples de code et les identifiants de l’API sont conservés tels quels.

Une bibliothèque modale légère et sans dépendance pour HTML et JavaScript simples. Configurer les dialogues avec des attributs de données ou les créer via l'API JavaScript.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

La version `1.2.0` comprend les modifications de préparation à la production documentées ici.

## Installation

```sh
npm install senangwebs-modals
```

Importer JavaScript et CSS explicitement dans un bundler:

```js
import SWM from 'senangwebs-modals';
import 'senangwebs-modals/css';

SWM.createModal({ title: 'Welcome', content: '<p>Trusted application markup.</p>' });
```

Les méthodes nommées et les déclarations TypeScript sont incluses dans la version 1.2.0:

```js
import { createModal, openModal, init, destroy } from 'senangwebs-modals';
```

CommonJS reste soutenu:

```js
const SWM = require('senangwebs-modals');
```

Pour le HTML simple, la correspondance de charge, les versions CSS et JavaScript en pin:

```html
<link rel="stylesheet" href="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.css">
<script src="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.js" defer></script>
```

Le paquet UMD expose `window.SWM`. Les produits existants `dist/swm.js` et `dist/swm.css` les chemins d'importation restent pris en charge. Le module natif est `dist/swm.mjs`; elle nécessite un lien de feuille de style séparé lorsqu'elle est utilisée directement dans un navigateur.

<a id="html-definitions"></a>
## Définitions HTML

```html
<div data-swm id="myModal" data-swm-title="Default title">
  <button type="button" data-swm-btn data-swm-title="Custom Modal"
    data-swm-position="center" data-swm-bg-color="#3498db"
    data-swm-bg-opacity="0.7" data-swm-bg-blur="3"
    data-swm-z-index="9999" data-swm-footer="Custom Footer">
    Open Modal
  </button>
  <div data-swm-body>
    <p>This is trusted modal content.</p>
  </div>
</div>
```

La configuration peut se trouver sur le conteneur ou la déclencheuse. L'attribut déclencheur actuel supprime la valeur du conteneur, y compris un attribut vide. Les définitions nichées utilisent leurs propres déclencheurs et corps.

```js
const handle = SWM.openModal('#myModal');
handle?.closeModal();
```

`openModal()` lit directement la définition et renvoie une poignée. Il n'envoie pas de clics ou d'autres écouteurs déclencheurs. Les sélecteurs invalides, les définitions manquantes et les corps manquants enregistrent une erreur et retournent `undefined`.

Un bouton de déclenchement est facultatif:

```html
<div data-swm id="autoModal" data-swm-title="Auto Modal">
  <div data-swm-body><p>Open this definition through SWM.openModal().</p></div>
</div>
```

<a id="javascript-api"></a>
## L' API du JavaScript

```js
const { modalOverlay, modal, closeModal } = SWM.createModal({
  title: 'Programmatic Modal',
  content: '<p>Trusted application markup.</p>',
  footer: '<button type="button">Continue</button>',
  position: 'top right',
  bgColor: '#3498db',
  bgOpacity: 0.7,
  bgBlur: 3,
  zIndex: 9999
});

closeModal();
```

`createModal()` accepte les options omises. Les deux méthodes d'ouverture renvoient `{ modalOverlay, modal, closeModal }`. `closeModal()` est idempotent; le retrait se termine après l'animation de fermeture, avec des retards d'annulation et de délai. S'il n'y a pas d'animation, y compris le mode de mouvement réduit, la suppression est synchrone.

Les modals se ferment également par le bouton de fermeture, le clic sur la superposition ou l'évasion. L'évasion et le rejet de la superposition affectent le dialogue supérieur. Les nouveaux dialogues s'accumulent au-dessus des dialogues existants, même lorsqu'un indice z inférieur est demandé; à l'indice z maximum du navigateur, l'ordre DOM ultérieur détermine l'accumulation.

| Propriété JavaScript | Attribut HTML | Par défaut / comportement |
|---|---|---|
| `title` | `data-swm-title` | Vacu; toujours rendu en texte |
| `content` | `[data-swm-body]` contenu | HTML vide; par défaut fiable |
| `footer` | `data-swm-footer` | HTML vide; par défaut fiable |
| `position` | `data-swm-position` | `center` |
| `bgColor` | `data-swm-bg-color` | `#000000`; three/six chiffre hex |
| `bgOpacity` | `data-swm-bg-opacity` | `0.5`; serré à 0–1 |
| `bgBlur` | `data-swm-bg-blur` | `0`; pixels non négatifs |
| `zIndex` | `data-swm-z-index` | `1000`; nombre entier défini |
| `contentMode` | `data-swm-content-mode` | `html` ou `text`; par défaut `html` |
| Uniquement déclaratif | `data-swm-content-strategy` | `copy` ou `move`; par défaut `copy` |

Les options numériques acceptent des nombres ou des chaînes numériques. Les valeurs vides, non finies, malformées et non prises en charge reviennent aux défauts; le flou négatif revient à zéro. Les positions sont `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`, et `bottom right`.

<a id="html-safety"></a>
### Sécurité HTML

`content` et `footer` sont **HTML fiable par défaut**. Ne jamais passer les entrées des utilisateurs, le contenu récupéré ou d'autres chaînes non fiables directement en mode HTML. Les désinfecter dans votre application avec un désinfectant HTML approprié, ou les rendre littéralement:

```js
SWM.createModal({
  title: 'User message',
  content: userProvidedText,
  footer: '<b>This will also remain literal text.</b>',
  contentMode: 'text'
});
```

`data-swm-content-mode="text"` copie le corps source `textContent` et rend les chaînes de pied littéralement. Le mode texte a la priorité sur la stratégie de déplacement. Le SWM ne comprend pas de désinfectant. Les attributs du gestionnaire d'événements et autres balises actives restent actives en mode HTML fiable.

<a id="preserve-live-content"></a>
### Préserver le contenu en direct

Le mode copie conserve le comportement historique: il reconstruit la marquage source. Il ne préserve pas les auditeurs d'événements, les valeurs d'entrée en direct ou l'identité des composants du cadre, et les identifiants sont dupliqués tant que la source et la copie coexistent. Utilisez une marque de source sans identifiant ou choisissez le mode de déplacement lorsque ces propriétés sont importantes.

```html
<div data-swm id="editor" data-swm-title="Edit profile"
  data-swm-content-strategy="move">
  <div data-swm-body>
    <label for="profileName">Name</label>
    <input id="profileName" value="Initial value">
  </div>
</div>
```

Le mode de déplacement transfère les nœuds enfants en direct dans la boîte de dialogue, préservant l'identité, les auditeurs, l'état d'entrée et les identifiants. Fermer ou détruire renvoie les nœuds restants du corps de dialogue à la source d'origine. Les nœuds ajoutés au corps de dialogue retournent également; les nœuds délibérément supprimés ne sont pas recréés. L'ouverture de la même définition déplacée renvoie sa poignée existante, y compris pendant sa fermeture. Réouvrir une fois le nettoyage terminé.

Le déplacement des nœuds DOM peut entrer en conflit avec le rendu d'un cadre. Le contenu appartenant au cadre devrait être géré tout au long du cycle de vie de ce cadre; la copie n'implique pas non plus l'assemblage automatique des composants.

Gardez les formulaires associés à l'intérieur du contenu déplacé, ou utilisez des attributs HTML `form` explicites. Le déplacement des champs hors d'une forme externe modifie leur association de forme native.

<a id="initialization-and-cleanup"></a>
### Initialisation et nettoyage

Les importations de navigateur initialisent automatiquement les déclencheurs délégués. `SWM.init()` est idempotent. `SWM.destroy()` ferme en synchrone toutes les boîtes de dialogue, restaure le contenu déplacé et l'état de la page, et supprime les auditeurs de documents. Appelez `init()` pour réactiver les déclencheurs déclaratifs. Une ouverture programmatique ultérieure initialise également la bibliothèque à nouveau.

Utilisez un SWM module/bundle chargé par document. La propriété du cycle de vie est par module; évitez de charger les distributions UMD et ESM ensemble.

<a id="ssr"></a>
### RSE

Importation ou exigence SWM sans DOM est sécurisé; `init()` et `destroy()` sont inoffensifs du côté du serveur. `createModal()` et `openModal()` nécessiter un document de navigateur avec un corps et jeter une erreur claire autrement. Appeler les méthodes de rendu après l'installation du client. SWM rend les dialogues côté client plutôt que le HTML côté serveur.

<a id="accessibility-and-layout"></a>
## Accès et mise en page

- Les dialogues ont un nom accessible, `role="dialog"` et `aria-modal="true"`.
- L'objectif initial entre dans le bouton de fermeture. Tab et Shift+Tab restent dans la boîte de dialogue active; les commandes disabled/hidden, les groupes radio et l'ordre d'index de tabs positifs sont gérés.
- Le contenu de fond et les dialogues inférieurs deviennent inertes, y compris les enfants du corps nouvellement ajoutés. Le défilement en arrière-plan est verrouillé jusqu'à la suppression de la dernière boîte de dialogue.
- La fermeture renvoie l'attention à un interlocuteur connexe, utilisable, au dialogue restant ou à une page fallback. La fermeture d'un dialogue inférieur ne détourne pas l'attention de celui supérieur.
- Les animations de fermeture conservent leur contenu jusqu'au nettoyage, et les préférences de mouvement réduit désactivent les animations.
- La mise en page est limitée par le point de vue, prend en charge le défilement de corps longs et ne nécessite pas de réinitialisation CSS ou Tailwind.

Donnez à chaque dialogue significatif un titre descriptif et étiquettez vos propres commandes. Évitez les valeurs positives de l'indice tab. Le contenu de l'application a encore besoin d'un marquage accessible; les contrôles automatisés ne peuvent pas établir une accessibilité complète.

Voir `examples/index.html` pour la démonstration de style existante et `examples/standalone.html`, pour un exemple sans dépendance utilisant du texte et du contenu déplacé.

<a id="browser-support"></a>
## Soutien au navigateur

Cible: les deux dernières versions stables de Chrome, Edge, Firefox et Safari, y compris Chrome mobile et Safari. Le support natif `inert` est nécessaire; les navigateurs plus anciens et Internet Explorer ne sont pas pris en charge. Le flou de fond est décoratif et revient à la couleur de superposition là où il n'est pas disponible.

<a id="development-and-release-checks"></a>
## Contrôles de développement et de libération

Utilisez Node.js 24 pour le développement:

```sh
npm ci
npm run test:install
npm run check
```

- `npm test`: contrôle de régression par unité et cycle de vie.
- `npm run test:browser`: Contrôle du navigateur Playwright avec analyse d'accessibilité automatisée.
- `npm run test:package`: les contrôles de tarball, SSR, export, TypeScript et CSS.
- `npm run build`: régénérer UMD, ESM, CSS, déclarations et cartes sources.
- `npm run dev`: regardez à la fois les distributions JavaScript et CSS.

<a id="license-and-support"></a>
## Licence et soutien

MIT — voir [LICENSE.md](LICENSE.md). Rapporte les problèmes dans le référentiel [GitHub](https://github.com/a-hakim/senangwebs-modals/issues).
