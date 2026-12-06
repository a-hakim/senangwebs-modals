# SenangWebs Modals (SWM)

<!-- README translations -->
[English](README.md) | [Bahasa Melayu](README.ms.md) | [Español](README.es.md) | [简体中文](README.zh-CN.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [日本語](README.ja.md) | [Português (Brasil)](README.pt-BR.md) | [한국어](README.ko.md) | [العربية](README.ar.md) | [हिन्दी](README.hi.md)
<!-- /README translations -->

> Diese Übersetzung wurde maschinell unterstützt. Das [englische README](README.md) ist die maßgebliche Referenz. Codebeispiele und API-Bezeichner bleiben unverändert.

Eine leichte, abhängigkeitsfreie Modalbibliothek für einfaches HTML und JavaScript. Konfigurieren Sie Dialoge mit Datenattributen oder erstellen Sie diese über die JavaScript API.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE.md)

Die Version `1.2.0` enthält die hier dokumentierten Änderungen der Produktionsbereitschaft.

## Installation

```sh
npm install senangwebs-modals
```

Importieren Sie JavaScript und CSS explizit in einem Bundler:

```js
import SWM from 'senangwebs-modals';
import 'senangwebs-modals/css';

SWM.createModal({ title: 'Welcome', content: '<p>Trusted application markup.</p>' });
```

Namensgebende Methoden und TypeScript-Erklärungen sind in Version 1.2.0 enthalten:

```js
import { createModal, openModal, init, destroy } from 'senangwebs-modals';
```

CommonJS wird weiterhin unterstützt:

```js
const SWM = require('senangwebs-modals');
```

Für einfache HTML, Last-Matching, CSS- und JavaScript-Versionen:

```html
<link rel="stylesheet" href="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.css">
<script src="https://unpkg.com/senangwebs-modals@1.2.0/dist/swm.js" defer></script>
```

Das UMD-Bündel zeigt `window.SWM`. Bestehende `dist/swm.js` und `dist/swm.css` Importwege werden weiterhin unterstützt. Das Modul ist `dist/swm.mjs`Sie benötigt einen separaten Stylesheet-Link, wenn sie direkt in einem Browser verwendet wird.

<a id="html-definitions"></a>
## HTML-Definitionen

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

Die Konfiguration kann auf dem Behälter oder dem Auslöser liegen. Ein aktuelles Auslöserattribut überträgt den Containerwert, einschließlich eines leeren Attributs. Die Definitionen von Nested verwenden ihre eigenen Auslöser und Körper.

```js
const handle = SWM.openModal('#myModal');
handle?.closeModal();
```

`openModal()` liest die Definition direkt und gibt einen Griff zurück. Es sendet keinen Klick oder lädt andere Auslöser aus. Ungültige Auswahlgeräte, fehlende Definitionen und fehlende Körper registrieren einen Fehler und geben `undefined` zurück.

Ein Auslöserknopf ist optional:

```html
<div data-swm id="autoModal" data-swm-title="Auto Modal">
  <div data-swm-body><p>Open this definition through SWM.openModal().</p></div>
</div>
```

<a id="javascript-api"></a>
## JavaScript-API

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

`createModal()` akzeptiert ausgelassenen Optionen. Beide Öffnungsmethoden geben `{ modalOverlay, modal, closeModal }` zurück. `closeModal()` ist idempotent; Entfernung endet nach der Nähe-Animierung mit Annullierung und Timeout-Backs. Wenn keine Animation vorhanden ist, einschließlich des Modus mit reduzierter Bewegung, ist die Entfernung synchron.

Die Modale schließen sich auch durch den Schließknopf, den Überlager-Klick oder den Escape-Klick. Die Entlassung und die Überlagerung beeinflussen den obersten Dialog. Neue Dialoge stapeln sich über bestehende Dialoge, auch wenn ein niedrigerer Z-index angefordert wird; bei dem maximalen Z-index des Browsers bestimmt die spätere DOM-Reihenfolge den Stapel.

| JavaScript-Eigenschaft | HTML-Attribut | Standard / Verhalten |
|---|---|---|
| `title` | `data-swm-title` | Leer; immer als Text übersetzt |
| `content` | `[data-swm-body]` Inhalte | Leer; standardmäßig vertrauenswürdiges HTML |
| `footer` | `data-swm-footer` | Leer; standardmäßig vertrauenswürdiges HTML |
| `position` | `data-swm-position` | `center` |
| `bgColor` | `data-swm-bg-color` | `#000000`; three/six Digit Hex |
| `bgOpacity` | `data-swm-bg-opacity` | `0.5`an 0–1 geklemmt; |
| `bgBlur` | `data-swm-bg-blur` | `0`Nicht-negative Pixel |
| `zIndex` | `data-swm-z-index` | `1000`Begrenzte ganze Zahl |
| `contentMode` | `data-swm-content-mode` | `html` oder `text`Verzögerung `html` |
| Allein mit Erklärung | `data-swm-content-strategy` | `copy` oder `move`Verzögerung `copy` |

Numerische Optionen akzeptieren Zahlen oder numerische Zeichenketten. Leere, unendliche, fehlerhafte und nicht unterstützte Werte fallen zurück zu Default; negative Verschleierung fällt wieder auf Null. Die Positionen sind `center`, `top`, `bottom`, `left`, `right`, `top left`, `top right`, `bottom left`und `bottom right`.

<a id="html-safety"></a>
### HTML-Sicherheit

`content` und `footer` sind **vertrauenswürdige HTML standardmäßig**. Übertragen Sie niemals Benutzerinput, eingehende Inhalte oder andere nicht vertrauenswürdige Strings direkt im HTML-Modus. Sanitieren Sie sie in Ihrer Anwendung mit einem geeigneten HTML-Sanitizer, oder renderen Sie sie buchstäblich:

```js
SWM.createModal({
  title: 'User message',
  content: userProvidedText,
  footer: '<b>This will also remain literal text.</b>',
  contentMode: 'text'
});
```

`data-swm-content-mode="text"` kopiert die `textContent` des Quellkörpers und stellt Fußseilen buchstäblich dar. Der Textmodus hat Vorrang vor der Bewegungsstrategie. SWM enthält keinen Sanitizer. Event-Handler-Attribute und andere aktive Markup bleiben im vertrauenswürdigen HTML-Modus aktiv.

<a id="preserve-live-content"></a>
### Speichern Sie Live-Inhalte

Der Kopie-Modus behält das historische Verhalten: Er rekonstruiert die Quellmarkierung. Es speichert keine Ereignislisten, Live-Eingabenwerte oder die Identität der Rahmenkomponenten und IDs werden doppelt kopiert, solange die Quelle und Kopie zusammenleben. Verwenden Sie ID-freie Quellmarkierung oder wählen Sie den Bewegungsmodus, wenn diese Eigenschaften wichtig sind.

```html
<div data-swm id="editor" data-swm-title="Edit profile"
  data-swm-content-strategy="move">
  <div data-swm-body>
    <label for="profileName">Name</label>
    <input id="profileName" value="Initial value">
  </div>
</div>
```

Der Move-Modus überträgt Live-Kinderknoten in den Dialog, wobei Identität, Zuhörer, Eingabezustand und IDs erhalten werden. Schließung oder Zerstörung führt die restlichen Knoten des Dialogkörpers zur ursprünglichen Quelle zurück. Die in den Dialogkörper hinzugefügten Knoten kehren ebenfalls zurück; absichtlich entfernte Knoten werden nicht neu erstellt. Wenn die gleiche verlegte Definition erneut geöffnet wird, wird der bestehende Griff auch während des Schließens zurückgegeben. Öffnen Sie nach der Reinigung.

Bewegende DOM-Knoten können mit dem Renderer eines Frameworks in Konflikt treten. Inhalte, die dem Framework gehören, sollten über den eigenen Lebenszyklus dieses Rahmens verwaltet werden; auch das Kopieren montiert Komponenten nicht automatisch.

Behalten Sie die zugehörigen Formulare innerhalb des veränderten Inhalts oder verwenden Sie explizite HTML-`form`-Attribute. Bewegung von Feldern aus einer äußeren Form verändert ihre ursprüngliche Formvereinigung.

<a id="initialization-and-cleanup"></a>
### Initialisierung und Reinigung

Browser-Importe initialisieren delegierte Auslöser automatisch. `SWM.init()` ist unfähig. `SWM.destroy()` schließt synchron alle verfügbaren Dialoge, stellt die veränderten Inhalte und den Seitenzustand wieder her und entfernt Dokumentenhörer. Rufen Sie `init()` an, um die deklarativen Auslöser wieder aktivieren zu können. Eine spätere programmatische Öffnung initialisiert auch die Bibliothek erneut.

Verwenden Sie pro Dokument einen geladenen SWM module/bundle. Das Eigentum des Lebenszyklus beträgt pro Modul; Vermeiden Sie das Zusammenladen der UMD- und ESM-Verteilungen.

### SSR

Import oder Anforderung SWM ohne DOM ist sicher; `init()` und `destroy()` sind harmlos auf der Serverseite. `createModal()` und `openModal()` Sie benötigen ein Browser-Dokument mit einem Körper und werfen einen klaren Fehler. Ruf-Rendering-Methoden nach dem Client-Mount. SWM stellt Dialogs auf der Clientseite statt HTML auf der Serverseite dar.

<a id="accessibility-and-layout"></a>
## Zugänglichkeit und Layout

- Die Dialoge haben einen zugänglichen Namen, `role="dialog"` und `aria-modal="true"`.
- Der erste Schwerpunkt wird auf der Schließungsknopf gesetzt. Tab und Shift+Tab bleiben im aktiven Dialog; disabled/hidden-Steuerungen, Funkgruppen und die positive Tabindex-Reihenfolge werden verarbeitet.
- Hintergrundinhalte und tiefere Dialogstellen werden inert, einschließlich neu hinzugefügter Körperkinder. Das Hintergrund-Scrolling ist gesperrt, bis der letzte Dialog entfernt wird.
- Schließen gibt den Fokus auf einen angeschlossenen, nutzbaren Anrufer, den verbleibenden Dialog oder eine Seite zurück. Wenn man einen unteren Dialog schließt, nimmt er nicht die Aufmerksamkeit des oberen.
- Schließende Animationen halten die Einbeziehung bis zur Reinigung fest, und die Vorlieben für reduzierte Bewegung deaktivieren Animationen.
- Das Layout ist durch den Sichtport begrenzt, unterstützt das Scrollen von langen Körpern und erfordert keinen CSS-Reset oder Tailwind.

Geben Sie jedem sinnvollen Dialog einen beschreibenden Titel und markieren Sie Ihre eigenen Steuerelemente. Vermeiden Sie positive Tabindexwerte. Die Inhalte der Anwendungen benötigen immer noch zugängliche Markierung; automatisierte Kontrollen können keine vollständige Zugänglichkeit ermitteln.

Siehe `examples/index.html` für die bestehende stilgebundene Demo und `examples/standalone.html` als abhängigkeitsfreies Beispiel mit Text und bewegtem Inhalt.

<a id="browser-support"></a>
## Browserunterstützung

Ziel: die beiden neuesten stabilen Versionen von Chrome, Edge, Firefox und Safari, einschließlich mobiler Chrome und Safari. Native `inert` Unterstützung ist erforderlich; ältere Browser und Internet Explorer werden nicht unterstützt. Die Hintergrundverblendung ist dekorativ und fällt dort zurück, wo sie nicht verfügbar ist.

<a id="development-and-release-checks"></a>
## Entwicklungs- und Freisetzungskontrollen

Nutzen Sie Node.js 24 für die Entwicklung:

```sh
npm ci
npm run test:install
npm run check
```

- `npm test`: Regressionsprüfungen der Einheit und des Lebenszyklus.
- `npm run test:browser`: Playwright-Browserprüfungen mit automatisierter Zugänglichkeitsanalyse.
- `npm run test:package`: Tarball, SSR, Exporte, TypeScript und CSS-Bundler-Checks.
- `npm run build`: Regeneration von UMD, ESM, CSS, Deklarationen und Quellkarten.
- `npm run dev`: Beobachten Sie sowohl JavaScript-Distributionen als auch CSS.

<a id="license-and-support"></a>
## Lizenz und Unterstützung

MIT — siehe [LICENSE.md](LICENSE.md). Berichte über Probleme im [GitHub-Repository](https://github.com/a-hakim/senangwebs-modals/issues).
