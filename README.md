# Ashutosh Bhattarai: personal site

Astro (static output) + Tailwind CSS v4. One page; vanilla TypeScript in `src/scripts/fun.ts` adds the scroll unlocking,
pointer effects and hidden bits. With JavaScript off, everything is visible and readable.

## Run locally

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # dist/
```

## Edit content

- **Projects:** `src/content/projects/<slug>.md` (frontmatter: title, kind, status, order, two-sentence summary). The body shows when the project is expanded.
- **Updates:** `src/content/updates/<name>.md` (frontmatter: date, title, optional `metrics: [{label, value}]`, optional `seq` for same-day order). The three seeds share a placeholder date; edit them.
- **CV:** the web view comes from `src/data/cv.json`. The PDF view shows `public/cv/page-1.webp` and `page-2.webp`, which are transparent masks painted in the theme's text colour, so the CV sits on the page instead of showing a white sheet. The download link serves `public/Ashutosh-Bhattarai-CV.pdf`.
- **Replace the CV:** put the new PDF at `public/Ashutosh-Bhattarai-CV.pdf`, then regenerate the page masks (see `scripts/make-cv-masks.py`).
- **Tabs:** the top tab bar is scroll-spy over the page sections (`src/layouts/Base.astro` for labels, `src/scripts/fun.ts` for behaviour).
- **Metric strip, focus text, outside-the-lab text:** `src/pages/index.astro`.
- **Effects:** `src/scripts/fun.ts`. Delete a block to remove an effect. The page also respects reduced-motion and coarse pointers.

The GitHub block is fetched at build time and cached in `src/data/github-cache.json`; if the fetch fails the cache is used.

## Deploy (two clicks)

1. Push to the `main` branch of a GitHub repo.
2. Settings → Pages → Source: **GitHub Actions**.

The workflow builds on push and nightly, and sets the site URL and base path automatically (including custom domains).
Custom domain: Settings → Pages → Custom domain, then add a `CNAME` (subdomain) or `A` records (apex) at your DNS provider, then enable HTTPS.
GitHub pauses scheduled workflows after 60 days of repo inactivity.
