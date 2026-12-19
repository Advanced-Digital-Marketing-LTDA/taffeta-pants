import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { once } from 'node:events';

const products = JSON.parse(readFileSync(new URL('../content/products.json', import.meta.url), 'utf8'));
const port = 4399;
const origin = `http://127.0.0.1:${port}`;
let server;

before(async () => {
  server = spawn(process.execPath, ['./dist/server/entry.mjs'], {
    cwd: new URL('..', import.meta.url),
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  for await (const chunk of server.stdout) if (String(chunk).includes('Server listening')) break;
});
after(async () => {
  server.kill();
  await once(server, 'exit');
});

const get = (path) => fetch(origin + path);
const text = async (path) => {
  const res = await get(path);
  assert.equal(res.status, 200, path);
  return res.text();
};

test('the home page lists every product with an https buy link that opens in a new tab', async () => {
  const html = await text('/');
  const anchors = html.match(/<a class="card[^>]*>/g);
  assert.equal(anchors.length, products.length);
  const hrefs = anchors.map((a) => a.match(/href="([^"]+)"/)[1].replaceAll('&amp;', '&'));
  assert.deepEqual(hrefs, products.map((p) => p.url));
  for (const a of anchors) assert.match(a, /target="_blank"/);
  for (const href of hrefs) assert.equal(new URL(href).protocol, 'https:');
});

test('every image the home page uses is served', async () => {
  const html = await text('/');
  const srcs = [...new Set([...html.matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]))];
  assert.equal(srcs.length, products.length + 1);
  for (const src of srcs) {
    const res = await get(src);
    assert.equal(res.status, 200, src);
    assert.equal(res.headers.get('content-type'), 'image/jpeg', src);
  }
});

test('canonical, sitemap and robots.txt agree on the site origin', async () => {
  const html = await text('/');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  assert.equal(canonical, new URL('/', process.env.SITE_URL).href);
  const sitemap = await text('/sitemap.xml');
  assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]), [canonical]);
  const robots = await text('/robots.txt');
  assert.ok(robots.split('\n').includes(`Sitemap: ${canonical}sitemap.xml`));
  assert.ok(robots.split('\n').includes('Allow: /'));
});

test('llms.txt lists exactly the products on the page with honest price counts', async () => {
  const llms = await text('/llms.txt');
  const edit = llms.split('## The edit')[1].split('## Page')[0];
  assert.deepEqual([...edit.matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]), products.map((p) => p.url));
  const priced = products.filter((p) => p.price).length;
  const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  assert.match(llms, new RegExp(`All ${words[products.length]} pairs .* prices for ${words[priced]} of them\\.`));
  for (const p of products.filter((x) => !x.price)) assert.ok(edit.includes(`Price shown on ${p.store}`));
});

test('health, build marker and missing routes behave for Coolify', async () => {
  assert.equal(await text('/healthz'), 'ok\n');
  const { commit } = JSON.parse(await text('/build.json'));
  assert.match(commit, /^(local|[a-f0-9]{40})$/);
  assert.equal((await get('/no-such-page')).status, 404);
});

