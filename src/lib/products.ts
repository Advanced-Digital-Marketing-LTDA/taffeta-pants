import products from '../../content/products.json';

export interface Product {
  brand: string;
  cut: string;
  name: string;
  price?: string;
  was?: string;
  store: string;
  tag?: string;
  sale?: boolean;
  waitlist?: boolean;
  img: string;
  alt: string;
  url: string;
}

export const items: Product[] = products;

const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const inWords = (n: number) => words[n] ?? String(n);
export const priced = items.filter((p) => p.price).length;
