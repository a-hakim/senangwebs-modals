import { normalizeOptions, positionStyles, hexToRgba, animationDuration } from './options.mjs';

let modalIdCounter = 0;
let initializedDocument;
let observer;
let pageState;
let redirectingFocus = false;
const instances = [];
const isolatedElements = new Map();
const movedDefinitions = new WeakMap();
const focusableSelector = 'a[href],area[href],button,input,select,textarea,iframe,object,embed,[contenteditable],[tabindex]';

function browserDocument() {
  if (typeof document === 'undefined' || !document.body || !document.defaultView) {
    throw new Error('SWM requires a browser document with document.body to render modals.');
  }
  return document;
}

function topInstance() {
  return instances[instances.length - 1];
}

function isUsable(element) {
  return element?.isConnected && typeof element.focus === 'function' &&
    !element.matches(':disabled') && !element.closest('[inert], [hidden], [aria-hidden="true"]') &&
    element.ownerDocument.defaultView.getComputedStyle(element).visibility !== 'hidden' &&
    element.getClientRects().length > 0;
}

function focusElement(element) {
  if (!isUsable(element)) return false;
  if (element.tabIndex < 0 && !element.hasAttribute('tabindex') && !element.isContentEditable) return false;
  element.focus({ preventScroll: true });
  return element.ownerDocument.activeElement === element;
}

function focusableElements(modal) {
  const candidates = [...modal.querySelectorAll(focusableSelector)]
    .filter(element => (element.tabIndex >= 0 ||
      (!element.hasAttribute('tabindex') && element.isContentEditable && !element.parentElement?.isContentEditable)) && isUsable(element));
  const tabbable = candidates.filter(element => {
    if (element.tagName !== 'INPUT' || element.type !== 'radio' || !element.name) return true;
    const group = candidates.filter(other => other.tagName === 'INPUT' && other.type === 'radio' &&
      other.name === element.name && other.form === element.form);
    return element === (group.find(other => other.checked) || group[0]);
  });
  return tabbable.sort((a, b) => {
    const left = a.tabIndex > 0 ? a.tabIndex : Infinity;
    const right = b.tabIndex > 0 ? b.tabIndex : Infinity;
    return left === right ? 0 : left - right;
  });
}

function focusDialog(instance) {
  if (!focusElement(instance.lastFocus)) {
    if (!focusElement(focusableElements(instance.modal)[0])) focusElement(instance.modal);
  }
}

function restoreAttribute(element, name, value) {
  if (value === null) element.removeAttribute(name);
  else element.setAttribute(name, value);
}

function restoreIsolation(element, saved) {
  restoreAttribute(element, 'inert', saved.inert);
  restoreAttribute(element, 'aria-hidden', saved.ariaHidden);
  isolatedElements.delete(element);
}

function syncIsolation() {
  const active = topInstance();
  for (const [element, saved] of isolatedElements) {
    if (!active || element === active.modalOverlay || element.parentNode !== initializedDocument.body) {
      restoreIsolation(element, saved);
    }
  }
  if (!active) return;
  for (const element of initializedDocument.body.children) {
    if (element === active.modalOverlay) continue;
    if (!isolatedElements.has(element)) {
      isolatedElements.set(element, {
        inert: element.getAttribute('inert'), ariaHidden: element.getAttribute('aria-hidden')
      });
    }
    element.setAttribute('inert', '');
    element.setAttribute('aria-hidden', 'true');
  }
}

function saveStyle(element, properties) {
  return properties.map(property => ({
    property, value: element.style.getPropertyValue(property),
    priority: element.style.getPropertyPriority(property)
  }));
}

function restoreStyle(element, styles) {
  for (const { property, value, priority } of styles) {
    if (value) element.style.setProperty(property, value, priority);
    else element.style.removeProperty(property);
  }
}

function lockPage(doc) {
  if (pageState) return;
  const body = doc.body;
  const root = doc.documentElement;
  pageState = {
    body, root, bodyStyles: saveStyle(body, ['overflow', 'overflow-x', 'overflow-y', 'padding-right']),
    rootStyles: saveStyle(root, ['overflow', 'overflow-x', 'overflow-y']), returnTarget: doc.activeElement
  };
  const scrollbarWidth = Math.max(0, doc.defaultView.innerWidth - root.clientWidth);
  if (scrollbarWidth) {
    const padding = parseFloat(doc.defaultView.getComputedStyle(body).paddingRight) || 0;
    body.style.setProperty('padding-right', `${padding + scrollbarWidth}px`, 'important');
  }
  body.style.setProperty('overflow', 'hidden', 'important');
  root.style.setProperty('overflow', 'hidden', 'important');
  observer = new doc.defaultView.MutationObserver(() => {
    for (const instance of [...instances]) {
      if (!instance.modalOverlay.isConnected) finishClose(instance);
    }
    syncIsolation();
  });
  observer.observe(body, { childList: true });
}

function unlockPage() {
  observer?.disconnect();
  observer = undefined;
  if (!pageState) return undefined;
  const saved = pageState;
  restoreStyle(saved.body, saved.bodyStyles);
  restoreStyle(saved.root, saved.rootStyles);
  pageState = undefined;
  return saved.returnTarget;
}

function focusPage(doc, target, originalTarget) {
  if (focusElement(target) || focusElement(originalTarget)) return;
  const fallback = [...doc.body.querySelectorAll(focusableSelector)]
    .find(element => element.tabIndex >= 0 && isUsable(element));
  if (focusElement(fallback)) return;
  const tabindex = doc.body.getAttribute('tabindex');
  doc.body.setAttribute('tabindex', '-1');
  doc.body.focus({ preventScroll: true });
  restoreAttribute(doc.body, 'tabindex', tabindex);
}

function finishClose(instance, restoreFocus = true) {
  if (instance.state === 'closed') return;
  const wasTop = topInstance() === instance;
  instance.state = 'closed';
  instance.doc.defaultView.clearTimeout(instance.timer);
  instance.modalOverlay.removeEventListener('animationend', instance.animationHandler);
  instance.modalOverlay.removeEventListener('animationcancel', instance.animationHandler);
  instance.modalOverlay.removeEventListener('click', instance.overlayClick);
  instance.closeButton.removeEventListener('click', instance.handle.closeModal);
  if (instance.sourceElement) {
    while (instance.body.firstChild) {
      instance.sourceElement.insertBefore(instance.body.firstChild,
        instance.marker.parentNode === instance.sourceElement ? instance.marker : null);
    }
    instance.marker.remove();
    movedDefinitions.delete(instance.sourceElement);
  }
  instance.modalOverlay.remove();
  instances.splice(instances.indexOf(instance), 1);
  syncIsolation();
  const originalTarget = instances.length ? undefined : unlockPage();
  if (!restoreFocus || !wasTop) return;
  const active = topInstance();
  if (active) {
    if (!active.modal.contains(instance.returnTarget) || !focusElement(instance.returnTarget)) focusDialog(active);
  } else {
    focusPage(instance.doc, instance.returnTarget, originalTarget);
  }
}

function closeInstance(instance) {
  if (instance.state !== 'open') return;
  instance.state = 'closing';
  instance.modalOverlay.classList.add('swm-closing');
  instance.modal.classList.add('swm-closing');
  const style = instance.doc.defaultView.getComputedStyle(instance.modalOverlay);
  const duration = animationDuration(style);
  if (!duration) {
    finishClose(instance);
    return;
  }
  const closingNames = style.animationName.split(',').map(name => name.trim());
  instance.animationHandler = event => {
    if (event.target !== instance.modalOverlay || !closingNames.includes(event.animationName)) return;
    if (event.type === 'animationcancel' || Date.now() - instance.closeStarted >= duration - 20) finishClose(instance);
  };
  instance.closeStarted = Date.now();
  instance.modalOverlay.addEventListener('animationend', instance.animationHandler);
  instance.modalOverlay.addEventListener('animationcancel', instance.animationHandler);
  instance.timer = instance.doc.defaultView.setTimeout(() => finishClose(instance), duration + 50);
}

function handleKeydown(event) {
  const active = topInstance();
  if (!active || event.isComposing) return;
  if (event.key === 'Escape') {
    if (event.defaultPrevented) return;
    event.preventDefault();
    active.handle.closeModal();
    return;
  }
  if (event.key !== 'Tab') return;
  const elements = focusableElements(active.modal);
  const first = elements[0];
  const last = elements[elements.length - 1];
  const focused = active.doc.activeElement;
  if (!first) {
    event.preventDefault();
    focusElement(active.modal);
  } else if (event.shiftKey && (focused === first || !elements.includes(focused))) {
    event.preventDefault();
    focusElement(last);
  } else if (!event.shiftKey && (focused === last || !elements.includes(focused))) {
    event.preventDefault();
    focusElement(first);
  }
}

function handleFocus(event) {
  const active = topInstance();
  if (!active || redirectingFocus) return;
  if (active.modal.contains(event.target)) {
    active.lastFocus = event.target;
  } else {
    redirectingFocus = true;
    try { focusDialog(active); } finally { redirectingFocus = false; }
  }
}

function ownedElement(container, selector) {
  return [...container.querySelectorAll(selector)].find(element => element.closest('[data-swm]') === container);
}

const attributeProperties = {
  title: 'title', footer: 'footer', position: 'position', bgColor: 'bg-color',
  bgOpacity: 'bg-opacity', bgBlur: 'bg-blur', zIndex: 'z-index',
  contentMode: 'content-mode', contentStrategy: 'content-strategy'
};

function openDefinition(container, trigger, invokedBy) {
  const body = ownedElement(container, '[data-swm-body]');
  if (!body) {
    console.error('SWM: No modal body found in the selected definition.');
    return undefined;
  }
  const existing = movedDefinitions.get(body);
  if (existing) return existing.handle;
  const options = {};
  for (const [property, attribute] of Object.entries(attributeProperties)) {
    options[property] = trigger?.getAttribute(`data-swm-${attribute}`) ??
      container.getAttribute(`data-swm-${attribute}`) ?? undefined;
  }
  options.content = options.contentMode === 'text' ? body.textContent : body.innerHTML;
  const move = options.contentStrategy === 'move' && options.contentMode !== 'text';
  return buildModal(options, move ? body : undefined, invokedBy);
}

function handleClick(event) {
  if (event.defaultPrevented || event.button > 0) return;
  const target = event.target?.nodeType === 1 ? event.target : event.target?.parentElement;
  const trigger = target?.closest('[data-swm-btn]');
  if (!trigger || trigger.matches(':disabled') || trigger.closest('[inert]')) return;
  const container = trigger.closest('[data-swm]');
  if (!container) return;
  const active = topInstance();
  if (active && (!active.modal.contains(trigger) || active.state === 'closing')) return;
  const handle = openDefinition(container, trigger, trigger);
  if (handle) event.preventDefault();
}

export function init() {
  if (typeof document === 'undefined' || !document.defaultView) return;
  if (initializedDocument === document) return;
  if (initializedDocument) destroy();
  initializedDocument = document;
  document.addEventListener('click', handleClick);
  document.addEventListener('keydown', handleKeydown);
  document.addEventListener('focusin', handleFocus);
}

export function destroy() {
  if (!initializedDocument) return;
  const doc = initializedDocument;
  const returnTarget = pageState?.returnTarget;
  const hadDialogs = instances.length > 0;
  while (instances.length) finishClose(topInstance(), false);
  doc.removeEventListener('click', handleClick);
  doc.removeEventListener('keydown', handleKeydown);
  doc.removeEventListener('focusin', handleFocus);
  initializedDocument = undefined;
  if (hadDialogs && doc.body) focusPage(doc, returnTarget);
}

function buildModal(input, sourceElement, trigger) {
  const doc = browserDocument();
  const options = normalizeOptions(input);
  init();
  const returnTarget = trigger && isUsable(trigger) ? trigger : doc.activeElement;
  const overlay = doc.createElement('div');
  overlay.className = 'swm-modal-overlay';
  overlay.style.setProperty('--swm-bg-color', hexToRgba(options.bgColor, options.bgOpacity));
  overlay.style.setProperty('--swm-bg-blur', `${options.bgBlur}px`);
  const zIndex = Math.min(2147483647, Math.max(options.zIndex, (topInstance()?.zIndex ?? -Infinity) + 1));
  overlay.style.setProperty('--swm-z-index', String(zIndex));
  Object.assign(overlay.style, positionStyles[options.position]);

  const modal = doc.createElement('div');
  modal.className = 'swm-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.tabIndex = -1;
  let titleId;
  do { titleId = `swm-title-${++modalIdCounter}`; } while (doc.getElementById(titleId));
  if (options.title) modal.setAttribute('aria-labelledby', titleId);
  else modal.setAttribute('aria-label', 'Modal dialog');

  const header = doc.createElement('div');
  header.className = 'swm-modal-header';
  const title = doc.createElement('h2');
  title.className = 'swm-modal-title';
  title.id = titleId;
  title.textContent = options.title;
  const closeButton = doc.createElement('button');
  closeButton.className = 'swm-modal-close';
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Close modal');
  const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
  for (const [name, value] of Object.entries({ width: '24', height: '24', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5', 'stroke-linecap': 'round', 'aria-hidden': 'true', focusable: 'false' })) svg.setAttribute(name, value);
  const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M6 18L18 6M6 6l12 12');
  svg.appendChild(path);
  closeButton.appendChild(svg);
  header.append(title, closeButton);
  const body = doc.createElement('div');
  body.className = 'swm-modal-body';
  if (!sourceElement) body[options.contentMode === 'text' ? 'textContent' : 'innerHTML'] = options.content;
  modal.append(header, body);
  if (options.footer) {
    const footer = doc.createElement('div');
    footer.className = 'swm-modal-footer';
    footer[options.contentMode === 'text' ? 'textContent' : 'innerHTML'] = options.footer;
    modal.appendChild(footer);
  }
  overlay.appendChild(modal);
  const instance = {
    doc, modalOverlay: overlay, modal, body, closeButton, returnTarget,
    sourceElement, zIndex, state: 'open', lastFocus: closeButton
  };
  instance.handle = { modalOverlay: overlay, modal, closeModal: () => closeInstance(instance) };
  instance.overlayClick = event => {
    if (event.target === overlay && topInstance() === instance) instance.handle.closeModal();
  };
  closeButton.addEventListener('click', instance.handle.closeModal);
  overlay.addEventListener('click', instance.overlayClick);

  if (sourceElement) {
    const children = [...sourceElement.childNodes];
    instance.marker = doc.createComment('swm-content');
    sourceElement.appendChild(instance.marker);
    for (const child of children) body.appendChild(child);
    movedDefinitions.set(sourceElement, instance);
  }
  lockPage(doc);
  doc.body.appendChild(overlay);
  instances.push(instance);
  closeButton.focus({ preventScroll: true });
  syncIsolation();
  return instance.handle;
}

export function createModal(options = {}) {
  return buildModal(options);
}

export function openModal(selector) {
  const doc = browserDocument();
  let container;
  try {
    if (typeof selector !== 'string' || !selector.trim()) throw new TypeError();
    container = doc.querySelector(selector);
  } catch {
    console.error('SWM: Invalid modal selector.');
    return undefined;
  }
  if (!container || !container.matches('[data-swm]')) {
    console.error('SWM: No modal definition found with the selected selector.');
    return undefined;
  }
  return openDefinition(container, ownedElement(container, '[data-swm-btn]'));
}

const SWM = { createModal, openModal, init, destroy };
init();
export default SWM;
