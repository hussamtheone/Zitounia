import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const port = Number(process.env.PORT || 4173);
const assets = new Map([
  ['/', 'index.html'],
  ['/index.html', 'index.html'],
  ['/app.js', 'app.js'],
  ['/styles.css', 'styles.css']
]);
const types = { html: 'text/html', css: 'text/css', js: 'text/javascript' };

createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost');
    const file = assets.get(pathname);
    if (!file) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Page introuvable');
      return;
    }
    const body = await readFile(new URL(file, import.meta.url));
    response.writeHead(200, {
      'Content-Type': types[file.split('.').pop()] + '; charset=utf-8',
      'Cache-Control': 'no-cache'
    });
    response.end(body);
  } catch {
    response.writeHead(500).end('Erreur de lecture');
  }
}).listen(port, '127.0.0.1', () => console.log(`Zitounia est disponible sur http://127.0.0.1:${port}`));
