// Local static build for leadhydraulic.com.
// site/ holds the 400 generated HTML pages (en + ru/ ar/ es/); site/public holds
// assets/, robots.txt, sitemap.xml and favicon.ico, copied verbatim into dist/.
// The page list is discovered from disk, so no generator scripts or remote
// release download are needed.
import { defineConfig } from 'vite';
import { resolve, relative } from 'node:path';
import { readdirSync, statSync } from 'node:fs';

const root = resolve(process.cwd(), 'site');
function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (name === 'public') return [];
    const p = resolve(dir, name);
    return statSync(p).isDirectory() ? htmlFiles(p) : name.endsWith('.html') ? [p] : [];
  });
}
const input = Object.fromEntries(
  htmlFiles(root).map((p) => [relative(root, p).replace(/(\/index)?\.html$/, ''), p])
);

export default defineConfig({
  root: 'site',
  publicDir: 'public',
  appType: 'mpa',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: { input }
  }
});
