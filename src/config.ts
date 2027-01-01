import defaults from './config.json';

export const config = { ...defaults, theme: { ...defaults.theme } };

function channels(hex: string) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}

function ink(hex: string) {
  const [r, g, b] = channels(hex).map(n => (n / 255) ** 2.2);
  return .2126 * r + .7152 * g + .0722 * b > .18 ? '0 0 0' : '255 255 255';
}

async function readConfig() {
  if (location.protocol === 'file:') return {};
  try {
    const response = await fetch('./config.json', { cache: 'no-store', signal: AbortSignal.timeout(3000) });
    if (response.ok) return await response.json();
  } catch {
    console.warn('Could not read config.json, using defaults.');
  }
  return {};
}

export async function loadConfig() {
  applyConfig(await readConfig(), false);
}

export function applyConfig(settings: Partial<typeof defaults>, strict = true) {
  const theme = { ...defaults.theme };
  for (const key of ['accent', 'panel', 'background'] as const) {
    const value = settings?.theme?.[key];
    if (value === undefined) continue;
    const hex = typeof value === 'string' ? value.trim().replace(/^#/, '') : '';
    if (/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) {
      theme[key] = '#' + (hex.length === 3 ? hex.replace(/./g, digit => digit + digit) : hex);
    } else if (strict) throw new Error('Invalid theme.' + key);
  }
  config.theme = theme;
  for (const key of ['animations', 'notifications', 'showTimer', 'kuzzle'] as const) {
    const value = settings?.[key];
    config[key] = typeof value === 'boolean' ? value : defaults[key];
  }

  const root = document.documentElement;
  root.style.setProperty('--accent-rgb', channels(theme.accent).join(' '));
  root.style.setProperty('--background-rgb', channels(theme.background).join(' '));
  root.style.setProperty('--panel', config.theme.panel);
  root.style.setProperty('--ink', ink(theme.panel));
  root.style.setProperty('--hot-toast-snackbar-close-btn-filter', ink(theme.panel) === '0 0 0' ? 'none' : 'invert(1)');
  root.style.setProperty('--accent-ink', ink(theme.accent));
  root.style.setProperty('--background-ink', ink(theme.background));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) config.animations = false;
  root.classList.toggle('no-motion', !config.animations);
}
