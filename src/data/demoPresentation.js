import { BEYOND_CURVE } from './rickDimensions.js';
import { HEIST_DARK, HEIST_LIGHT } from './heistThemes.js';
import { isDimensionalTheme, isGaloTheme } from './themes.js';

export function demoPresentation(theme, dimension) {
  if (isDimensionalTheme(theme)) {
    if (dimension === BEYOND_CURVE) return 'beyond';
    return dimension === 'corrupted' ? 'citadel' : 'garage';
  }
  if (theme === HEIST_DARK) return 'bank';
  if (theme === HEIST_LIGHT) return 'monitor';
  return isGaloTheme(theme) ? 'arena' : 'showcase';
}

export function isEmbeddedPortfolio() {
  return typeof window !== 'undefined' &&
    (window.self !== window.top || new URLSearchParams(window.location.search).get('embed') === '1');
}
