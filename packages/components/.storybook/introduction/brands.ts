import type { Brand } from './brands.types';

/**
 * Invented brands: none of them exists. Each one dresses the same components
 * through their custom properties and the Quasar brand colour, with no fork.
 */
export const BRANDS: readonly Brand[] = [
  {
    id: 'storytype',
    name: 'Storytype',
    tagline: 'The defaults, out of the box',
    primary: '#2c3f91',
    panel: '#111827',
    onPanel: '#f9fafb',
    alert: '#ef4444',
    alertOnLight: '#b91c1c',
    success: '#10b981',
    info: '#60a5fa',
    font: 'system-ui, -apple-system, "Segoe UI", sans-serif',
  },
  {
    id: 'lumora',
    name: 'Lumora',
    tagline: 'Solar energy for small towns',
    primary: '#b45309',
    panel: '#1c1917',
    onPanel: '#fde68a',
    alert: '#f87171',
    alertOnLight: '#b42318',
    success: '#84cc16',
    info: '#fbbf24',
    font: '"Trebuchet MS", "Segoe UI", sans-serif',
  },
  {
    id: 'kestrel',
    name: 'Kestrel Labs',
    tagline: 'Water quality sensors',
    primary: '#0f766e',
    panel: '#042f2e',
    onPanel: '#ccfbf1',
    alert: '#fb7185',
    alertOnLight: '#be123c',
    success: '#2dd4bf',
    info: '#67e8f9',
    font: '"Avenir Next", Avenir, "Segoe UI", sans-serif',
  },
  {
    id: 'bramble',
    name: 'Bramble & Co.',
    tagline: 'A bookshop with a café',
    primary: '#7e22ce',
    panel: '#2e1065',
    onPanel: '#f3e8ff',
    alert: '#fca5a5',
    alertOnLight: '#9f1239',
    success: '#86efac',
    info: '#c4b5fd',
    font: 'Georgia, "Iowan Old Style", serif',
  },
  {
    id: 'vantor',
    name: 'Vantor Rail',
    tagline: 'Night trains across the coast',
    primary: '#1d4ed8',
    panel: '#0b1220',
    onPanel: '#e0e7ff',
    alert: '#f97316',
    alertOnLight: '#b93809',
    success: '#22c55e',
    info: '#93c5fd',
    font: '"Gill Sans", "Gill Sans MT", Calibri, sans-serif',
  },
];

/** The CSS custom properties that dress the components in a brand, set on a wrapper. */
export function brandProperties(brand: Brand): Readonly<Record<string, string>> {
  return {
    '--q-primary': brand.primary,
    '--storytype-font-family': brand.font,
    '--storytype-counter-panel-bg': brand.panel,
    '--storytype-counter-panel-fg': brand.onPanel,
    '--storytype-counter-panel-alert': brand.alert,
    '--storytype-connection-status-success': brand.success,
    '--storytype-connection-status-info': brand.info,
    '--storytype-connection-status-danger': brand.alert,
    '--storytype-connection-status-retry-bg': brand.primary,
    '--storytype-error-message-danger': brand.alertOnLight,
    '--storytype-button-primary-bg': brand.primary,
    '--storytype-button-font-family': brand.font,
    '--storytype-playback-controls-font-family': brand.font,
  };
}

/** A monogram logo for the brand, as an SVG data URL: the initial on the brand colour. */
export function brandLogo(brand: Brand): string {
  const initial = brand.name.trim().charAt(0).toUpperCase();
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">',
    `<rect width="64" height="64" rx="16" fill="${brand.primary}"/>`,
    `<text x="32" y="43" font-family="Georgia, serif" font-size="34" font-weight="700" text-anchor="middle" fill="#ffffff">${initial}</text>`,
    '</svg>',
  ].join('');
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
