# Vortex design

The site uses the Vortex design: a dark interface with a tunnel of project screens in the hero, the VD monogram logo (V and D drawn as one stroke), and scroll-driven motion.

## Where things live

| Part | File |
| --- | --- |
| Page markup for every route | `src/vortex/render.ts` |
| Page content (home, about, process, team profiles, case studies, legal) | `src/vortex/content.json` |
| Optimised project images | `public/assets/vortex/` (made by `scripts/make_vortex_images.py`) |
| Layout, header, menu, SEO tags | `src/layouts/VortexLayout.astro` |
| Styles | `src/styles/vortex.css` |
| Behaviour (hero, scroll animation, video, filters, image viewer, form, menu) | `src/scripts/vortex.ts` |
| Logo files | `public/favicon.svg`, `public/apple-touch-icon.png`, `public/og-vortex.png` |

Every route is static HTML. GSAP (ScrollTrigger) drives scroll animation. Fonts (Unbounded, Geist Sans) are self-hosted through Fontsource, which fits the `font-src 'self'` policy in `public/_headers`.

## Before launch

- Set `PUBLIC_SITE_URL` to the real domain. Until it is set, every page sends `noindex`.
- Set `PUBLIC_FORMSPREE_ENDPOINT` so the contact form sends. Without it, the form prepares the inquiry for the visitor to copy and says nothing was sent.
- Set `PUBLIC_CONTACT_EMAIL` to show an email address on the contact page.
- The privacy policy and terms are templates and need legal review.

## Changing content

Edit `src/vortex/content.json`. A case study's title must match its file in `src/content/case-studies/`; `npm test` checks this and checks that every image exists. After replacing project screenshots, run `python3 scripts/make_vortex_images.py`.

## Tests

`npm test` (unit) and `npm run test:e2e` (every route at phone width, menu, work filter, form validation, image viewer).
