# Taffeta Bureau

The taffetapants.com shop page: a one-column edit of designer taffeta pants, each linking to the store that sells it. Built on the ADM Astro template (Site-Bootstrap-ADM) and served by the Astro standalone Node server on Coolify.

Products live in `content/products.json`; the home page and `/llms.txt` are built from it. The home page, `/sitemap.xml`, `/robots.txt` and `/llms.txt` take their URLs from `SITE_URL` at build time.

```sh
cp .env.example .env
npm ci
npm run check
npm run build
npm test
npm start
```

Use Node 24.19 and npm 11.9. `npm test` starts the built server and checks the shop links, images, sitemap, robots.txt, llms.txt, `/healthz`, `/build.json` and the 404 page.

## Coolify

Build pack Dockerfile, root context, `/Dockerfile`, exposed port 4321. Set `SITE_URL=https://taffetapants.com` as a build variable and enable source commit availability during build (Advanced → Build) so `/build.json` shows the deployed commit. Keep `HOST=0.0.0.0` and `PORT=4321`. Set the application domain to `https://taffetapants.com:4321` and point the domain's A record at the server. No volume is needed.

After a deploy, check the home page, an image, a missing page (404), `/healthz` (`ok`) and `/build.json`.
