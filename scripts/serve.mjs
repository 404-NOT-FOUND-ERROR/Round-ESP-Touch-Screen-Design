import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const routes = new Map([
  ['/', 'index.html'], ['/index.html', 'index.html'],
  ...['DESIGN.md', 'TOOLS.md', 'design-system/tokens.css', 'design-system/round.css', 'src/gallery.css',
    'src/locale.js', 'src/components.js', 'src/gallery.js', 'src/pages.js', 'src/main.js'].map(file => [`/${file}`, file]),
]);
const types = { html: 'text/html', md: 'text/markdown', css: 'text/css', js: 'text/javascript' };
const port = Number(process.env.ESP_PREVIEW_PORT || 4318);

createServer(async (request, response) => {
  const route = routes.get(new URL(request.url, 'http://127.0.0.1').pathname);
  if (!route) {
    response.writeHead(404).end();
    return;
  }
  try {
    const content = await readFile(new URL(route, root));
    response.writeHead(200, { 'Content-Type': `${types[route.split('.').at(-1)]}; charset=utf-8`, 'Cache-Control': 'no-store' }).end(content);
  } catch {
    response.writeHead(500).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}/`));
