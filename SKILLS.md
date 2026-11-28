---
name: senangwebs-modals
description: Customizable modal dialogs via HTML data attributes or JavaScript API with positioning, animations, and accessibility.
version: 1.2.0
package: senangwebs-modals
---

# SenangWebs Modals (SWM)

## Quick Reference

- **Purpose**: Modal dialog system with declarative HTML and JS API
- **Entry**: `src/js/swm.js` → `dist/swm.js` (UMD/CommonJS main), `dist/swm.mjs` (ESM module), `dist/swm.css` (import CSS explicitly)
- **Global**: `SWM`
- **Types**: `dist/swm.d.cts`, `dist/swm.d.mts`, `dist/swm.d.ts`, `dist/swm.css.d.ts`
- **Dependencies**: none
- **Scripts**: `npm run build`, `npm run dev`, `npm run prepublishOnly`, `npm test`, `npm run test:browser`, `npm run test:install`, `npm run test:package`, `npm run check`

## Workflow

Work from the repository root. Read `README.md`, `package.json`, and the source files you will touch before editing. Match existing patterns and the `swm-` CSS prefix.

## HTML Data Attributes

### Modal container
| Attribute | Description |
|---|---|
| `data-swm` | Modal container flag |

### Trigger button
| Attribute | Values |
|---|---|
| `data-swm-btn` | Marks element as modal trigger |
| `data-swm-title` | Modal title text |
| `data-swm-position` | `center`, `top`, `top left`, `top right`, `bottom`, `bottom left`, `bottom right`, `left`, `right` |
| `data-swm-bg-color` | Overlay color (hex) |
| `data-swm-bg-opacity` | Overlay opacity (0–1) |
| `data-swm-bg-blur` | Backdrop blur (px) |
| `data-swm-z-index` | Overlay z-index |
| `data-swm-footer` | Footer text |
| `data-swm-content-mode` | `html` (trusted HTML, default) or `text` (literal body/footer text) |
| `data-swm-content-strategy` | `copy` (default) or `move` (live nodes, restored on cleanup); text mode takes precedence |

### Content
| Attribute | Description |
|---|---|
| `data-swm-body` | Modal body content container |

## JavaScript API

```js
// Create modal programmatically (returns { closeModal })
const { closeModal } = SWM.createModal({
  title, content, footer, position,
  bgColor, bgOpacity, bgBlur, zIndex
})

// Open an HTML-defined modal
const handle = SWM.openModal('#myModal') // Returns a handle or undefined; no synthetic click

// Close programmatic modal
closeModal()

// Lifecycle: auto-initialized in the browser; SSR imports are safe
SWM.init()
SWM.destroy() // Synchronously closes dialogs, restores page state, removes listeners
```

## Focus Areas

- Modal trigger/content wiring via `data-swm` + `data-swm-btn` + `data-swm-body`
- Positioning: 9 fixed positions
- Overlay: color, opacity, backdrop-blur, z-index
- Open/close lifecycle: animation, topmost-modal focus trapping, dialog ARIA attributes
- Close triggers: X button, overlay click, Escape key
- Repeated instances: multiple modals on same page
- Focus management: moves to the close button, cycles with Tab/Shift+Tab, returns to trigger on close

## Implementation Guidance

- Preserve backward compatibility for all attributes, method signatures, and CSS classes
- Test Escape key and overlay-click close on all positions
- Verify Tab and Shift+Tab cannot leave the topmost open modal
- Verify focus returns to the triggering element after close
- Check nested modals don't break z-index stacking

## Validation

```bash
npm run build
npm run test:package
npm test                 # unit tests
npm run test:browser     # after npm run test:install
npm run prepublishOnly   # build + npm test + test:package
npm run check            # build + npm test + test:package + test:browser
```

`prepublishOnly` and `check` run the unit tests.

Ask the user before running any unit tests, including scripts that run them, unless they have already allowed it in this session.
