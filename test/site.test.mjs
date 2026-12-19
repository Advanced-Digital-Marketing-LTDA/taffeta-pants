import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const html = read('index.html');
const unescape = (s) => s.replaceAll('&amp;', '&');
const cards = [...html.matchAll(/<a class="card[^"]*" href="([^"]+)"/g)].map((m) => unescape(m[1]));
const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)[1];

test('every product card opens a store over https in a new tab', () => {
  assert.equal(cards.length, 8);
  for (const url of cards) assert.equal(new URL(url).protocol, 'https:');
  const anchors = html.match(/<a class="card[^>]+>/g);
  for (const a of anchors) assert.match(a, /target="_blank" rel="noopener"/);
});

test('every image on the page exists in the repo', () => {
  const srcs = [...html.matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(srcs.length, 9);
  for (const src of srcs) assert.ok(existsSync(new URL(`../${src}`, import.meta.url)), src);
});

test('sitemap, robots.txt and canonical point at the same site', () => {
  const loc = read('sitemap.xml').match(/<loc>([^<]+)<\/loc>/)[1];
  assert.equal(loc, canonical);
  assert.match(read('robots.txt'), new RegExp(`^Sitemap: ${canonical}sitemap\\.xml$`, 'm'));
});

test('llms.txt lists exactly the products on the page', () => {
  const llms = read('llms.txt');
  const edit = llms.split('## The edit')[1].split('## Page')[0];
  const links = [...edit.matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]);
  assert.deepEqual(links, cards);
  assert.ok(llms.includes(`(${canonical})`));
});
