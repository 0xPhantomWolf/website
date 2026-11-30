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

Every route is static HTML. GSAP (ScrollTrigger) drives scroll animation. Fonts (Unbounded, Geist Sans) are self-hosted through Fontsource, which fits the `font-src 'self'` policy in `public/_headers`. `astro.config.ts` stops Vite from inlining small font files as `data:` URIs, which that policy would block.

## Before launch

- Set `PUBLIC_SITE_URL` to the real domain. Until it is set, every page sends `noindex`.
- Set `PUBLIC_FORMSPREE_ENDPOINT` so the contact form sends. Without it, the form prepares the inquiry for the visitor to copy and says nothing was sent.
- Set `PUBLIC_CONTACT_EMAIL` to show an email address on the contact page.
- The privacy policy and terms are templates and need legal review.
- Replace `public/images/vortex-digital-hall.png` (the About page photo). It still shows the old gold logo.

## Changing content

Edit `src/vortex/content.json`. A case study's title must match its file in `src/content/case-studies/`; `npm test` checks this and checks that every image exists. After replacing project screenshots, run `python3 scripts/make_vortex_images.py`.

## Tests

`npm test` (unit) and `npm run test:e2e` (every route at phone width, menu and its keyboard focus, work filter, form validation and the unconfigured-form message, image viewer, FAQ, and the CSP in `public/_headers`).

## Content and the CMS pipeline (not wired yet)

The Vortex pages read `src/vortex/content.json` directly. They do not go through `src/lib/content`, so the Directus release pipeline does not reach them:

- `CONTENT_SOURCE=cms` and `cms-shadow` change nothing that is rendered, and `npm run cms:build-local` builds the JSON content. The old `BaseLayout` called `ensureContentMode()`, which checked the active release, wrote the build pin and ran the shadow parity audit. Nothing calls it now, so a `cms` build no longer fails closed.
- The pages do not apply the publication gates. `publicationApproved`, `draft` and `sample` in `src/content/case-studies/*.md`, and `isPublished` in `src/data/team.ts`, only shape the sitemap: unpublishing a project there leaves its page built. (Today all six case studies are approved and all nine people are published, so the output matches.)

Wiring it would take:

1. **The build gate.** Call `ensureContentMode()` once per build again (from `VortexLayout.astro` or a helper every page calls).
2. **One source for cases and people.** A small adapter (for example `src/vortex/source.ts`) returns `Case[]` and `Person[]`: from `getProjectsForRender()` and `getTeamForRender()` in `cms` mode, and from `content.json` filtered by the same publication gates in `local` mode. `render.ts` and the pages use it instead of `CASES` and `PEOPLE`.
3. **Fields the CMS does not hold.** `NormalizedProject` has the title, client, category, filters, technologies, URL and screenshots, but not the subtitle, overview, challenge, feature list, technology status notes, role, dates, delivered, built with, integrations, QA, evidence, summary or accent colour. `NormalizedTeamMember` has the intro, biography, responsibilities, expertise and related people, but not the design's section groups, summary or thumbnail. Either add these to the Directus schema (`cms/scripts/apply-schema.mjs`, `directus-mappers.ts`, the release snapshot types), or keep them in `content.json` keyed by slug and merge them over the CMS record.
4. **Images.** `cms:media` materialises original screenshots. The design expects the 800 and 1600 px WebP and 720 px phone crops made by `scripts/make_vortex_images.py`, so run the same resize on materialised media or fall back to the originals.
5. **Page copy.** The CMS homepage record covers the hero and team film, and page sections cover about, process and FAQ, but they would need mapping onto the design's blocks. The home specialities and the privacy and terms text have no CMS collection.
6. **Tests.** Extend the content unit test to check the publication gates, and run the e2e suite against a fixture release (`npm run cms:fixture:seed`).
