import defaults from './config.json';

export const config = { ...defaults, theme: { ...defaults.theme } };

function rgb(hex: string) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(' ');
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
  const settings = await readConfig();
  for (const key of ['animations', 'notifications', 'showTimer', 'kuzzle'] as const) {
    if (typeof settings?.[key] === 'boolean') config[key] = settings[key];
  }

  for (const key of ['accent', 'panel', 'background'] as const) {
    const colour = settings?.theme?.[key];
    if (typeof colour === 'string' && /^#[0-9a-f]{6}$/i.test(colour)) config.theme[key] = colour;
  }

  const root = document.documentElement;
  root.style.setProperty('--accent-rgb', rgb(config.theme.accent));
  root.style.setProperty('--background-rgb', rgb(config.theme.background));
  root.style.setProperty('--panel', config.theme.panel);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) config.animations = false;
  root.classList.toggle('no-motion', !config.animations);
}
