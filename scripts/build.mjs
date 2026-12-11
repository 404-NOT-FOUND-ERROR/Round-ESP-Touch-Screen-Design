import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lvglHeader } from './export-lvgl.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFile(new URL(file, root), 'utf8');
const styles = ['design-system/tokens.css', 'design-system/round.css', 'src/gallery.css'];
const modules = ['src/locale.js', 'src/components.js', 'src/gallery.js', 'src/pages.js', 'src/main.js'];
const [template, design, toolGuide, css, js] = await Promise.all([
  read('index.html'), read('DESIGN.md'), read('TOOLS.md'),
  Promise.all(styles.map(read)), Promise.all(modules.map(read)),
]);

const code = js.map(source => source
  .replace(/^import .*;\r?\n/gm, '')
  .replace(/^export (?=function |async function |const )/gm, '')
).join('\n');
const sourceData = JSON.stringify({ 'DESIGN.md': design, 'TOOLS.md': toolGuide }).replaceAll('<', '\\u003c');
const standalone = template
  .replace(/  <link rel="stylesheet"[^>]+>\r?\n/g, '')
  .replace('</head>', () => `<style>\n${css.join('\n')}\n</style>\n</head>`)
  .replace(/<script type="module" src="\.\/src\/main\.js"><\/script>/, () =>
    `<script id="design-source-data" type="application/json">${sourceData}</script>\n<script>\n(() => {\n${code}\n})();\n</script>`);
const destination = new URL('../dist/', import.meta.url);
await mkdir(destination, { recursive: true });
async function writePortable(filename, source) {
  const output = new URL(filename, destination);
  if (process.platform === 'win32') {
    const bytes = Buffer.from(source, 'utf8');
    const command = '$bytes = [Convert]::FromBase64String([Console]::In.ReadToEnd()); ' +
      '[IO.File]::WriteAllBytes($env:ESP_PORTABLE_OUTPUT, $bytes)';
    const result = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command], {
      input: bytes.toString('base64'),
      env: { ...process.env, ESP_PORTABLE_OUTPUT: fileURLToPath(output) },
      stdio: ['pipe', 'inherit', 'inherit'],
    });
    if (result.status !== 0) throw result.error ?? new Error(`Export failed: ${filename}`);
  } else {
    await writeFile(output, source);
  }
  console.log(`Exported dist/${filename}`);
}

await writePortable('ESP圆屏设计规范.html', standalone);
await writePortable('DESIGN.md', design);
await writePortable('TOOLS.md', toolGuide);
await writePortable('esp_round_styles.h', await lvglHeader());
