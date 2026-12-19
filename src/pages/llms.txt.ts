import type { APIRoute } from 'astro';
import { items, inWords, priced } from '../lib/products';

const cuts = [...new Set(items.map((p) => p.cut.toLowerCase()))];
const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : xs[0]);

const line = (p: (typeof items)[number]) => {
  const was = p.was ? ` (was ${p.was})` : '';
  const price = p.price ? p.price + was : `Price shown on ${p.store}`;
  return `- [${p.brand}: ${p.name}](${p.url}): ${p.cut}. ${price}. ${p.waitlist ? 'Waitlist' : 'Buy'} via ${p.store}.`;
};

export const GET: APIRoute = ({ site }) => {
  const all = inWords(items.length);
  const body = `# Taffeta Bureau

> Taffeta Bureau is a one-page edit of designer taffeta pants. Each pair links to the store that sells it, and buyers check out on that store's site.

The page lists ${all} pairs across ${list(cuts)} cuts. Prices are in the currency of each store.

## The edit

${items.map(line).join('\n')}

## Page

- [Shop page](${new URL('/', site)}): All ${all} pairs with photos and buy links, and prices for ${inWords(priced)} of them.
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
