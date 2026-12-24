import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { server } from './serve.mjs';

let base;
before(async () => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

test('la page charge ses ressources en français', async () => {
  const page = await fetch(base + '/?source=test');
  assert.equal(page.status, 200);
  const html = await page.text();
  assert.match(html, /lang="fr-MA"/);
  assert.match(html, /Zitounia/);
  for (const [path, type] of [['/styles.css', 'text/css'], ['/app.js', 'text/javascript']]) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200);
    assert.ok(response.headers.get('content-type').startsWith(type));
    assert.ok((await response.text()).length > 0);
  }
});

test('HEAD renvoie la taille du document sans son contenu', async () => {
  const response = await fetch(base, { method: 'HEAD' });
  assert.equal(response.status, 200);
  assert.ok(Number(response.headers.get('content-length')) > 0);
  assert.equal(await response.text(), '');
});

test('le serveur local ne reçoit pas de commandes', async () => {
  const response = await fetch(base, { method: 'POST' });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET, HEAD');
  assert.equal((await fetch(base + '/inconnu')).status, 404);
});
