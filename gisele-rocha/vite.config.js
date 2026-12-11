import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SECTION_TAG = /<!--\s*@secao\s+([\w-]+)\s*-->/g;

function injectSections(html) {
  return html.replace(SECTION_TAG, (_, name) => {
    const filePath = resolve(import.meta.dirname, `src/sections/${name}.html`);
    return injectSections(readFileSync(filePath, 'utf8'));
  });
}

function secoesPlugin() {
  return {
    name: 'secoes',
    transformIndexHtml: {
      order: 'pre',
      handler: injectSections,
    },
    handleHotUpdate({ file, server }) {
      if (file.replace(/\\/g, '/').includes('/src/sections/') && file.endsWith('.html')) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}

export default defineConfig({
  plugins: [secoesPlugin()],
  preview: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
  },
});
