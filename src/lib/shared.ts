import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'Sacrilegious Theosis';
// GitHub Pages serves this project repo at /<repo-name>/, so every internal
// URL is prefixed with Astro's configured base path.
export const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
export const withBase = (path: string) => `${basePath}/${path.replace(/^\//, '')}`;

// The home page is the base path itself (e.g. /SacrilegiousTheosis/).
// A bare '/' would resolve to the domain root (https://cyberneticspecter.github.io/),
// outside this project site.
export const homeUrl = `${basePath}/`;

export const docsRoute = withBase('docs');
export const docsImageRoute = withBase('og/docs');

export const gitConfig = {
  user: 'CyberneticSpecter',
  repo: 'SacrilegiousTheosis',
  branch: 'main',
};

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.webp'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
