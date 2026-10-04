const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test.beforeEach(async ({ page }) => {
  await page.goto('/tests/browser/fixture.html');
});

test('declarative opening provides labels, containment, and native form safety', async ({ page }) => {
  await page.locator('#trigger').click();
  const dialog = page.getByRole('dialog', { name: 'Trigger title' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Close modal' })).toBeFocused();
  await expect(dialog.getByRole('button', { name: 'Close modal' })).toHaveAttribute('type', 'button');
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Last action' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Close modal' })).toBeFocused();
  await page.evaluate(() => document.querySelector('#external').focus());
  await expect(dialog.getByRole('button', { name: 'Close modal' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
  await expect(page.locator('#trigger')).toBeFocused();
});

for (const close of ['button', 'overlay', 'Escape', 'API']) {
  test(`closing via ${close} restores page state`, async ({ page }) => {
    await page.locator('#external').focus();
    await page.evaluate(() => { window.handle = SWM.createModal({ title: 'Close paths' }); });
    if (close === 'button') await page.getByRole('button', { name: 'Close modal' }).click();
    if (close === 'overlay') await page.locator('.swm-modal-overlay').click({ position: { x: 2, y: 2 } });
    if (close === 'Escape') await page.keyboard.press('Escape');
    if (close === 'API') await page.evaluate(() => { handle.closeModal(); handle.closeModal(); });
    await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
    await expect(page.locator('#external')).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    await expect(page.locator('main')).not.toHaveAttribute('inert');
  });
}

test('reduced motion and absent CSS both close synchronously', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await page.evaluate(() => {
    const handle = SWM.createModal(); handle.closeModal();
    return handle.modalOverlay.isConnected;
  })).toBe(false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('link[rel=stylesheet]').evaluate(element => element.remove());
  expect(await page.evaluate(() => {
    const handle = SWM.createModal(); handle.closeModal();
    return handle.modalOverlay.isConnected;
  })).toBe(false);
});

test('missing animation events use the fallback while maintaining containment', async ({ page }) => {
  await page.evaluate(() => {
    window.handle = SWM.createModal();
    for (const event of ['animationend', 'animationcancel']) {
      handle.modalOverlay.addEventListener(event, event => event.stopImmediatePropagation(), true);
    }
    handle.closeModal();
  });
  await expect(page.locator('main')).toHaveAttribute('inert', '');
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Close modal' })).toBeFocused();
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
});

test('cancelling the closing animation releases the overlay', async ({ page }) => {
  await page.evaluate(async () => {
    window.handle = SWM.createModal();
    handle.closeModal();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    handle.modalOverlay.style.animation = 'none';
  });
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
});

test('rapid reopening does not restore focus away from the new dialog', async ({ page }) => {
  await page.evaluate(() => {
    const first = SWM.createModal({ title: 'First' });
    first.closeModal();
    window.second = SWM.createModal({ title: 'Second' });
  });
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(1);
  await expect(page.getByRole('dialog', { name: 'Second' }).getByRole('button')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
});

test('topmost Escape, custom stacking, and lower-dialog closing preserve focus', async ({ page }) => {
  await page.locator('#external').focus();
  const indices = await page.evaluate(() => {
    window.lower = SWM.createModal({ title: 'Lower', zIndex: 9999 });
    window.upper = SWM.createModal({ title: 'Upper', zIndex: 1 });
    return [getComputedStyle(lower.modalOverlay).zIndex, getComputedStyle(upper.modalOverlay).zIndex];
  });
  expect(Number(indices[1])).toBeGreaterThan(Number(indices[0]));
  await page.keyboard.press('Escape');
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(1);
  await expect(page.getByRole('dialog', { name: 'Lower' }).getByRole('button')).toBeFocused();
  await page.evaluate(() => { window.upper = SWM.createModal({ title: 'Upper again' }); lower.closeModal(); });
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(1);
  await expect(page.getByRole('dialog', { name: 'Upper again' }).getByRole('button')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
  await expect(page.locator('#external')).toBeFocused();
});

test('dynamic background isolation and scroll state are restored exactly', async ({ page }) => {
  await page.evaluate(() => {
    document.body.style.setProperty('overflow', 'auto', 'important');
    document.body.style.paddingRight = '5px';
    window.handle = SWM.createModal();
    const background = document.createElement('button');
    background.id = 'dynamic'; background.textContent = 'Dynamic action';
    background.setAttribute('aria-hidden', 'false');
    document.body.appendChild(background);
  });
  await expect(page.locator('#dynamic')).toHaveAttribute('inert', '');
  await expect(page.locator('#dynamic')).toHaveAttribute('aria-hidden', 'true');
  expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden');
  await page.evaluate(() => handle.closeModal());
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
  await expect(page.locator('#dynamic')).not.toHaveAttribute('inert');
  await expect(page.locator('#dynamic')).toHaveAttribute('aria-hidden', 'false');
  expect(await page.evaluate(() => [document.body.style.overflow, document.body.style.getPropertyPriority('overflow'), document.body.style.paddingRight])).toEqual(['auto', 'important', '5px']);
});

test('removed invokers fall back to a connected page control', async ({ page }) => {
  await page.locator('#trigger').click();
  await page.locator('#trigger').evaluate(element => element.remove());
  await page.keyboard.press('Escape');
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
  expect(await page.evaluate(() => document.activeElement.isConnected && !document.activeElement.closest('.swm-modal'))).toBe(true);
  await expect(page.locator('#external')).toBeFocused();
});

test('programmatic definitions return handles without triggering unrelated click listeners', async ({ page }) => {
  await page.locator('#external').focus();
  const result = await page.evaluate(() => {
    let clicks = 0;
    document.querySelector('#trigger').addEventListener('click', () => clicks++);
    window.handle = SWM.openModal('#definition');
    return { clicks, title: handle.modal.querySelector('h2').textContent, opacity: handle.modalOverlay.style.getPropertyValue('--swm-bg-color') };
  });
  expect(result).toEqual({ clicks: 0, title: 'Trigger title', opacity: 'rgba(0, 0, 0, 0.6)' });
  await page.evaluate(() => handle.closeModal());
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
  await expect(page.locator('#external')).toBeFocused();
  expect(await page.evaluate(() => ['[', '#absent', '#external'].map(selector => SWM.openModal(selector) === undefined))).toEqual([true, true, true]);
});

test('text mode never interprets body or footer markup and overrides move strategy', async ({ page }) => {
  await page.evaluate(() => { window.handle = SWM.openModal('#text'); });
  await expect(page.locator('.swm-modal-body')).toHaveText('<img src=x onerror=alert(1)>');
  await expect(page.locator('.swm-modal-footer')).toHaveText('<img src=x onerror=alert(1)>');
  await expect(page.locator('.swm-modal img')).toHaveCount(0);
  await expect(page.locator('#text [data-swm-body]')).toHaveText('<img src=x onerror=alert(1)>');
  await page.evaluate(() => {
    SWM.destroy();
    SWM.createModal({ contentMode: 'text', content: '<svg onload=alert(1)>', footer: '<b>Footer</b>', title: '<b>Title</b>' });
  });
  await expect(page.locator('.swm-modal-body')).toHaveText('<svg onload=alert(1)>');
  await expect(page.locator('.swm-modal-body svg')).toHaveCount(0);
  await expect(page.locator('.swm-modal-title')).toHaveText('<b>Title</b>');
});

test('moved content retains identity, listeners, state, and returns once on cleanup', async ({ page }) => {
  const same = await page.evaluate(() => {
    window.input = document.querySelector('#live-input');
    input.value = 'Edited before opening';
    window.clicks = 0;
    document.querySelector('#live-button').addEventListener('click', () => clicks++);
    window.handle = SWM.openModal('#move');
    return handle === SWM.openModal('#move') && handle.modal.querySelector('input') === input;
  });
  expect(same).toBe(true);
  await expect(page.locator('#live-input')).toHaveCount(1);
  await expect(page.locator('.swm-modal input')).toHaveValue('Edited before opening');
  await page.locator('#live-button').click();
  expect(await page.evaluate(() => clicks)).toBe(1);
  await page.locator('#live-input').fill('Edited while open');
  await page.evaluate(() => SWM.destroy());
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
  await expect(page.locator('#move input')).toHaveValue('Edited while open');
  expect(await page.evaluate(() => document.querySelector('#move input') === input)).toBe(true);
  await page.evaluate(() => { window.handle = SWM.openModal('#move'); handle.closeModal(); });
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
  await expect(page.locator('#move input')).toHaveCount(1);
});

test('destroy restores state during animation and init can safely bind again', async ({ page }) => {
  await page.evaluate(() => { SWM.init(); SWM.init(); });
  await page.locator('#trigger').click();
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(1);
  await page.evaluate(() => { SWM.destroy(); SWM.destroy(); });
  await page.locator('#trigger').click();
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
  await page.evaluate(() => SWM.init());
  await page.locator('#trigger').click();
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(1);
});

test('native ESM exposes default and named methods in the browser', async ({ page }) => {
  await page.evaluate(async () => {
    SWM.destroy();
    const module = await import('/dist/swm.mjs');
    if (module.createModal !== module.default.createModal) throw new Error('Export mismatch');
    window.moduleSWM = module.default;
    module.createModal({ title: 'Native ESM' });
  });
  await expect(page.getByRole('dialog', { name: 'Native ESM' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
});

test('tab order handles disabled fieldsets, radio groups, and positive tabindex', async ({ page }) => {
  await page.evaluate(() => SWM.createModal({ content: `
    <button tabindex="1" id="priority">Priority</button>
    <fieldset disabled><input aria-label="Disabled field" tabindex="0"></fieldset>
    <label><input type="radio" name="choice" id="unchecked">One</label>
    <label><input type="radio" name="choice" id="checked" checked>Two</label>
    <button id="final">Final</button>` }));
  await page.locator('#final').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('#priority')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Close modal' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#checked')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#final')).toBeFocused();
});

test('contenteditable elements remain in the tab cycle and explicit negative tabindex stays excluded', async ({ page }) => {
  await page.evaluate(() => SWM.createModal({ content: '<div contenteditable="true" aria-label="Editable text">Edit me</div><div contenteditable="true" tabindex="-1">Excluded</div>' }));
  const close = page.getByRole('button', { name: 'Close modal' });
  await page.keyboard.press('Tab');
  await expect(page.locator('[aria-label="Editable text"]')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('[aria-label="Editable text"]')).toBeFocused();
});

test('all nine positions stay within a narrow viewport and long bodies scroll', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const position of ['center', 'top', 'bottom', 'left', 'right', 'top left', 'top right', 'bottom left', 'bottom right']) {
    await page.evaluate(position => {
      SWM.createModal({ position, title: 'Long content', content: '<p>' + 'Long unbrokencontent'.repeat(500) + '</p>' });
    }, position);
    const box = await page.locator('.swm-modal').boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(-1);
    expect(box.y).toBeGreaterThanOrEqual(-1);
    expect(box.x + box.width).toBeLessThanOrEqual(321);
    expect(box.y + box.height).toBeLessThanOrEqual(481);
    expect(await page.locator('.swm-modal-body').evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator('.swm-modal-overlay')).toHaveCount(0);
  }
  // A 320px viewport plus doubled text approximates the reflow pressure of zoom.
  await page.addStyleTag({ content: 'body { font-size: 200%; }' });
  await page.evaluate(() => SWM.createModal({ title: 'Zoomed content', content: '<p>' + 'Content '.repeat(100) + '</p>' }));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('generated dialog passes automated accessibility checks', async ({ page }) => {
  await page.evaluate(() => SWM.createModal({ title: 'Accessible dialog', content: '<p>Review this information.</p><label>Name <input></label>' }));
  await page.locator('.swm-modal-overlay').evaluate(element =>
    Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => {}))));
  const results = await new AxeBuilder({ page }).include('.swm-modal-overlay').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
});
