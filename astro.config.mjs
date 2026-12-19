import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

try {
  process.loadEnvFile();
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

if (!process.env.SITE_URL) throw new Error('Set SITE_URL, for example https://taffetapants.com');

export default defineConfig({
  site: process.env.SITE_URL,
  output: 'static',
  adapter: node({ mode: 'standalone' }),
  devToolbar: { enabled: false },
});
