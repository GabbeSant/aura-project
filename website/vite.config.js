import { defineConfig, loadEnv } from 'vite';
import { resolve } from 'node:path';

const pages = ['index', 'login', 'cadastro', 'perfil', 'privacidade', 'termos', 'excluir-dados'];
const site = import.meta.dirname;

export default defineConfig(({ mode, command }) => {
  const legacy = mode === 'legacy';
  const single = legacy || mode === 'current';
  const root = legacy ? resolve(site, 'legacy') : site;
  const env = loadEnv(mode, site, 'VITE_');
  // Em hospedagens distintas, cada edição aponta à URL pública da outra.
  const destination =
    (legacy ? env.VITE_CURRENT_URL : env.VITE_LEGACY_URL) ||
    (command === 'serve' ? 'http://localhost:' + (legacy ? 5173 : 5174) + '/index.html' : '');
  if (single && destination && !/^https?:\/\//.test(destination)) throw Error('URL da outra edição inválida');
  return {
    root,
    envDir: site,
    base: './',
    publicDir: legacy ? false : 'public',
    server: single ? { port: legacy ? 5174 : 5173, strictPort: true, fs: { allow: [site] } } : {},
    plugins:
      single && destination
        ? [
            {
              name: 'aura-editions',
              transformIndexHtml(html) {
                const link = legacy ? '../index.html' : './legacy/index.html';
                return html.replace('href="' + link + '"', 'href="' + new URL(destination).href + '"');
              },
            },
          ]
        : [],
    build: {
      outDir: resolve(site, single ? 'dist-' + mode : 'dist'),
      rollupOptions: {
        input: (single ? [''] : ['', 'legacy']).flatMap((folder) =>
          pages.map((page) => resolve(root, folder, page + '.html')),
        ),
      },
    },
  };
});
