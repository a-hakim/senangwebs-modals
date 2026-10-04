# Changelog

## 1.2.0 — compatible 1.x production-readiness update

- Fix cleanup when closing animations are missing, cancelled, or fail to emit events.
- Preserve focus containment while closing and when nested dialogs close out of order.
- Isolate background content and lower dialogs, lock scrolling, and restore prior page state.
- Add text-only rendering and opt-in movement/restoration of live declarative content.
- Return handles from `openModal()` without dispatching synthetic trigger clicks.
- Add idempotent `init()` and synchronous `destroy()` cleanup.
- Normalize configuration and constrain layout without requiring a CSS reset.
- Respect reduced motion and improve focus visibility and form safety.
- Add SSR-safe imports, native ESM, declarations, and compatible package subpaths.
- Add unit, browser, accessibility, package, and CI release checks.
- Update vulnerable development dependencies within compatible version ranges.

### Integration notes

- HTML strings and copied declarative content remain defaults. Only use trusted HTML or select text mode.
- `openModal()` now opens directly; applications that previously depended on unrelated trigger click handlers must call those actions explicitly.
- Background content is inert until all dialogs close. Scrolling styles are restored after the final cleanup.
- A requested z-index may be raised to keep a newer dialog above the existing stack.

## 1.1.1

- Previous published baseline.
