import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeOptions, hexToRgba, animationDuration } from '../../src/js/options.mjs';

test('omitted options preserve documented defaults', () => {
  assert.deepEqual(normalizeOptions(), {
    title: '', content: '', footer: '', position: 'center', bgColor: '#000000',
    bgOpacity: 0.5, bgBlur: 0, zIndex: 1000, contentMode: 'html'
  });
});

test('numeric strings are supported without accepting partial or non-finite values', () => {
  const valid = normalizeOptions({ bgOpacity: '0', bgBlur: '2.5', zIndex: '0' });
  assert.equal(valid.bgOpacity, 0);
  assert.equal(valid.bgBlur, 2.5);
  assert.equal(valid.zIndex, 0);
  for (const value of ['', ' ', '3px', 'Infinity', NaN, Infinity, null, true, {}]) {
    const result = normalizeOptions({ bgOpacity: value, bgBlur: value, zIndex: value });
    assert.equal(result.bgOpacity, 0.5);
    assert.equal(result.bgBlur, 0);
    assert.equal(result.zIndex, 1000);
  }
});

test('opacity is bounded, negative blur is rejected, z-index is a bounded integer', () => {
  assert.equal(normalizeOptions({ bgOpacity: -5 }).bgOpacity, 0);
  assert.equal(normalizeOptions({ bgOpacity: 5 }).bgOpacity, 1);
  assert.equal(normalizeOptions({ bgBlur: -1 }).bgBlur, 0);
  assert.equal(normalizeOptions({ zIndex: 1000.9 }).zIndex, 1000);
  assert.equal(normalizeOptions({ zIndex: 1e20 }).zIndex, 2147483647);
});

test('position and color validation rejects inherited names and invalid hex', () => {
  for (const position of ['__proto__', 'constructor', 'unknown']) {
    assert.equal(normalizeOptions({ position }).position, 'center');
  }
  assert.equal(normalizeOptions({ position: 'top right' }).position, 'top right');
  assert.equal(normalizeOptions({ bgColor: 'red' }).bgColor, '#000000');
  assert.equal(hexToRgba('#aBc', 0.7), 'rgba(170, 187, 204, 0.7)');
});

test('invalid option containers fail clearly before creating a dialog', () => {
  for (const options of [null, [], 'content', 4]) assert.throws(() => normalizeOptions(options), TypeError);
});

test('closing duration respects units, delays, repeated CSS lists and no-animation names', () => {
  const style = { animationName: 'fade, other', animationDuration: '0.3s, 50ms', animationDelay: '100ms', animationIterationCount: '2, 1' };
  assert.equal(animationDuration(style), 700);
  assert.equal(animationDuration({ ...style, animationName: 'none', animationDuration: '20s' }), 0);
  assert.equal(animationDuration({ ...style, animationName: 'fade', animationIterationCount: 'infinite' }), 400);
  assert.equal(animationDuration({ ...style, animationName: 'fade', animationDelay: '-1s' }), 0);
});
