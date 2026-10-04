export const positionStyles = Object.freeze({
  'top left': { alignItems: 'flex-start', justifyContent: 'flex-start', padding: '1rem' },
  'top right': { alignItems: 'flex-start', justifyContent: 'flex-end', padding: '1rem' },
  'bottom left': { alignItems: 'flex-end', justifyContent: 'flex-start', padding: '1rem' },
  'bottom right': { alignItems: 'flex-end', justifyContent: 'flex-end', padding: '1rem' },
  center: { alignItems: 'center', justifyContent: 'center', padding: '1rem' },
  top: { alignItems: 'flex-start', justifyContent: 'center', padding: '1rem 0' },
  bottom: { alignItems: 'flex-end', justifyContent: 'center', padding: '1rem 0' },
  left: { alignItems: 'center', justifyContent: 'flex-start', padding: '0 1rem' },
  right: { alignItems: 'center', justifyContent: 'flex-end', padding: '0 1rem' }
});

function finiteNumber(value, fallback) {
  if (typeof value !== 'number' && typeof value !== 'string') return fallback;
  if (typeof value === 'string' && !value.trim()) return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

export function normalizeOptions(options = {}) {
  if (!options || typeof options !== 'object' || Array.isArray(options)) {
    throw new TypeError('SWM options must be an object.');
  }
  const blur = finiteNumber(options.bgBlur, 0);
  const zIndex = finiteNumber(options.zIndex, 1000);
  return {
    title: String(options.title ?? ''),
    content: String(options.content ?? ''),
    footer: String(options.footer ?? ''),
    position: Object.hasOwn(positionStyles, options.position) ? options.position : 'center',
    bgColor: typeof options.bgColor === 'string' && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(options.bgColor)
      ? options.bgColor : '#000000',
    bgOpacity: Math.min(1, Math.max(0, finiteNumber(options.bgOpacity, 0.5))),
    bgBlur: blur >= 0 ? blur : 0,
    zIndex: Math.min(2147483647, Math.max(-2147483648, Math.trunc(zIndex))),
    contentMode: options.contentMode === 'text' ? 'text' : 'html'
  };
}

export function hexToRgba(hex, opacity) {
  const digits = hex.slice(1);
  const expanded = digits.length === 3 ? [...digits].map(char => char + char).join('') : digits;
  const channels = [0, 2, 4].map(index => parseInt(expanded.slice(index, index + 2), 16));
  return `rgba(${channels.join(', ')}, ${opacity})`;
}

export function animationDuration(style) {
  const names = style.animationName.split(',').map(value => value.trim());
  const times = value => value.split(',').map(part => {
    const number = parseFloat(part) || 0;
    return part.trim().endsWith('ms') ? number : number * 1000;
  });
  const durations = times(style.animationDuration);
  const delays = times(style.animationDelay);
  const iterations = style.animationIterationCount.split(',').map(value => Number(value.trim()));
  return names.reduce((longest, name, index) => {
    if (!name || name === 'none') return longest;
    const count = iterations[index % iterations.length];
    // An infinite consumer animation must never prevent a dialog from closing.
    const repeats = Number.isFinite(count) ? Math.max(0, count) : 1;
    const duration = durations[index % durations.length] * repeats;
    return Math.max(longest, Math.max(0, duration + delays[index % delays.length]));
  }, 0);
}
