// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import fumadocs from '@fumadocs/astro';
import { satteri } from '@astrojs/markdown-satteri';
import { citationPlugin } from './src/lib/citation-plugin.ts';

export default defineConfig({
  site: 'https://cyberneticspecter.github.io',
  base: '/SacrilegiousTheosis',
  markdown: {
    processor: satteri({
      features: { math: true },
    }),
  },
  integrations: [
    fumadocs({
      components: './src/components/mdx.tsx',
      mdastPlugins: (plugins) => [citationPlugin, ...plugins],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
