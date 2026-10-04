import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import SWM from '../../src/js/core.mjs';

let dom;
beforeEach(() => {
  dom = new JSDOM('<!doctype html><html><body><button id="trigger">Open</button></body></html>', { pretendToBeVisual: true });
  globalThis.document = dom.window.document;
  // jsdom has no layout engine. Browser tests validate actual visibility and tab order.
  dom.window.HTMLElement.prototype.getClientRects = function () {
    return this.isConnected && !this.closest('[hidden], [style*="display: none"]') ? [{}] : [];
  };
  document.querySelector('#trigger').focus();
});
afterEach(() => {
  SWM.destroy();
  dom.window.close();
  delete globalThis.document;
});

test('closing without animations is immediate and repeat calls are harmless', () => {
  const handle = SWM.createModal();
  assert.equal(document.querySelector('#trigger').hasAttribute('inert'), true);
  handle.closeModal();
  handle.closeModal();
  assert.equal(handle.modalOverlay.isConnected, false);
  assert.equal(document.querySelector('#trigger').hasAttribute('inert'), false);
  assert.equal(document.activeElement.id, 'trigger');
});

test('missing animation events still clean up and retain isolation until removal', async () => {
  const getComputedStyle = dom.window.getComputedStyle.bind(dom.window);
  dom.window.getComputedStyle = element => {
    if (element.classList.contains('swm-closing')) {
      return { animationName: 'swmFadeOut', animationDuration: '10ms', animationDelay: '0s', animationIterationCount: '1' };
    }
    return getComputedStyle(element);
  };
  const handle = SWM.createModal();
  handle.closeModal();
  handle.closeModal();
  assert.equal(handle.modalOverlay.isConnected, true);
  assert.equal(document.querySelector('#trigger').hasAttribute('inert'), true);
  await new Promise(resolve => setTimeout(resolve, 100));
  assert.equal(handle.modalOverlay.isConnected, false);
  assert.equal(document.activeElement.id, 'trigger');
});

test('closing a lower dialog preserves focus and final focus avoids detached nodes', () => {
  const lower = SWM.createModal({ content: '<button id="inside">Inside</button>' });
  const upper = SWM.createModal();
  const upperFocus = document.activeElement;
  lower.closeModal();
  assert.equal(document.activeElement, upperFocus);
  assert.equal(upper.modalOverlay.isConnected, true);
  upper.closeModal();
  assert.equal(document.activeElement.id, 'trigger');
  assert.equal(document.activeElement.isConnected, true);
});

test('destroy restores content, exact attributes and inline style priorities', () => {
  const trigger = document.querySelector('#trigger');
  trigger.setAttribute('aria-hidden', 'false');
  document.body.style.setProperty('overflow', 'scroll', 'important');
  document.body.style.setProperty('padding-right', '3px', 'important');
  document.documentElement.style.setProperty('overflow', 'auto');
  const definition = document.createElement('div');
  definition.innerHTML = '<div data-swm id="moved" data-swm-content-strategy="move"><div data-swm-body><input id="input" value="initial"></div></div>';
  document.body.append(definition);
  const input = document.querySelector('#input');
  input.value = 'live';
  SWM.openModal('#moved');
  assert.equal(document.querySelectorAll('#input').length, 1);
  assert.equal(document.querySelector('.swm-modal-body input'), input);
  SWM.destroy();
  SWM.destroy();
  assert.equal(document.querySelector('[data-swm-body] input'), input);
  assert.equal(input.value, 'live');
  assert.equal(trigger.getAttribute('aria-hidden'), 'false');
  assert.equal(document.body.style.overflow, 'scroll');
  assert.equal(document.body.style.getPropertyPriority('overflow'), 'important');
  assert.equal(document.body.style.paddingRight, '3px');
  assert.equal(document.documentElement.style.overflow, 'auto');
});

test('dynamic background elements are isolated and their original state is restored', async () => {
  const handle = SWM.createModal();
  const element = document.createElement('button');
  element.setAttribute('inert', 'existing');
  element.setAttribute('aria-hidden', 'false');
  document.body.appendChild(element);
  await new Promise(resolve => dom.window.queueMicrotask(resolve));
  assert.equal(element.getAttribute('aria-hidden'), 'true');
  handle.closeModal();
  assert.equal(element.getAttribute('inert'), 'existing');
  assert.equal(element.getAttribute('aria-hidden'), 'false');
});

test('independent overflow axes are preserved after page unlocking', () => {
  document.body.style.setProperty('overflow-x', 'scroll', 'important');
  document.body.style.setProperty('overflow-y', 'auto');
  document.documentElement.style.setProperty('overflow-y', 'scroll');
  SWM.createModal().closeModal();
  assert.equal(document.body.style.overflowX, 'scroll');
  assert.equal(document.body.style.getPropertyPriority('overflow-x'), 'important');
  assert.equal(document.body.style.overflowY, 'auto');
  assert.equal(document.documentElement.style.overflowY, 'scroll');
});

test('externally removed overlays release page resources', async () => {
  const handle = SWM.createModal();
  handle.modalOverlay.remove();
  await new Promise(resolve => dom.window.queueMicrotask(resolve));
  assert.equal(document.querySelector('#trigger').hasAttribute('inert'), false);
  assert.equal(document.body.style.overflow, '');
  handle.closeModal();
});

test('init is idempotent and destroy disables delegation until initialized again', () => {
  document.body.insertAdjacentHTML('beforeend', '<div data-swm><button data-swm-btn id="declarative">Open</button><div data-swm-body>Body</div></div>');
  SWM.init();
  SWM.init();
  document.querySelector('#declarative').click();
  assert.equal(document.querySelectorAll('.swm-modal-overlay').length, 1);
  SWM.destroy();
  document.querySelector('#declarative').click();
  assert.equal(document.querySelectorAll('.swm-modal-overlay').length, 0);
  SWM.init();
  document.querySelector('#declarative').click();
  assert.equal(document.querySelectorAll('.swm-modal-overlay').length, 1);
});

test('rendering methods fail clearly without a document and lifecycle methods are SSR safe', () => {
  delete globalThis.document;
  SWM.init();
  assert.throws(() => SWM.createModal(), /requires a browser document/);
  assert.throws(() => SWM.openModal('#modal'), /requires a browser document/);
  SWM.destroy();
});
