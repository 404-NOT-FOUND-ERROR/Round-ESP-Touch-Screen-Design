import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const modules = ['src/locale.js', 'src/components.js', 'src/gallery.js', 'src/pages.js', 'src/main.js'];
const scripts = [...modules, 'scripts/build.mjs', 'scripts/check.mjs', 'scripts/serve.mjs', 'scripts/export-lvgl.mjs'];
const visualSources = ['index.html', 'design-system/tokens.css', 'design-system/round.css', 'src/gallery.css', ...modules];
for (const source of scripts) execFileSync(process.execPath, ['--check', fileURLToPath(new URL(source, root))], { stdio: 'inherit' });
for (const source of visualSources) {
  const content = readFileSync(new URL(source, root), 'utf8');
  if (/<(?:img|image)\b|(?:background(?:-image)?:|mask(?:-image)?:)\s*url\s*\(|data:image\//i.test(content)) {
    throw new Error(`Image dependency in ${source}`);
  }
}
console.log('JavaScript syntax and image-free surface checks passed.');
