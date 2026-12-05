# SSN ACM-W Student Chapter

The website for the SSN ACM-W Student Chapter at SSN College of Engineering. It introduces the chapter, brings its events, projects and publications together, and helps students find ways to get involved.

The site opens with **The Thread We Carry**, a scroll-driven journey through six women whose work shaped computing. The journey ends at an interactive fork. Visitors can also jump to the **Living Mosaic**, a butterfly-shaped homepage that links to the chapter's sections.

## Explore the website

| Page | What you'll find |
| --- | --- |
| `/` · The Thread We Carry | Illustrated milestones from Ada Lovelace to Fei-Fei Li, with shortcuts to the navigation fork and Living Mosaic. |
| `/home` · Living Mosaic | An interactive map of the chapter's sections. |
| `/about` · About ACM-W | The chapter's mission, history and charter. |
| `/events` · Events & Experiences | Hackathons, coding contests, talks and workshops, including YŪGO’26, Code in Tandem and WISE. |
| `/projects` · Projects & Research | Student work in systems and networking, including Orderbook, IIsy and TCP Sniffer. |
| `/editorial` · Editorial & Gazette | Chapter stories, individual article pages and a rotating archive of five Gazette editions with a page-turn reader and PDF links. |
| `/outreach` · Outreach & CS Pathshala | The chapter's computational thinking workshops and outreach work with schools. |
| `/team` · Team & Leadership | Chapter governance and faculty coordination. |
| `/join-us` · Join Us | Ways to get involved with the student chapter and explore ACM membership. |

The Events and Projects sections are being expanded with a browsable event reel, filters and event detail pages, and an interactive 3D project lab with a reading view.

## Run locally

Use Node.js 26 to match CI, with npm for dependencies.

```bash
git clone --branch preview https://github.com/ACM-W-2026/acmw-website.git
cd acmw-website
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run build` for a production build and `npm start` to serve it locally.

## How the site is built

The site uses Next.js App Router, React, TypeScript and Tailwind CSS. GSAP, SVG and Canvas drive the timeline and mosaic interactions. Routes live in `src/app/`, shared UI in `src/components/`, and chapter content in `src/data/` and the corresponding folders under `src/sections/`.

Before submitting a site change, run lint, type checking, unit tests and a build. CI also runs publication asset checks and Playwright browser tests.

```bash
npm run lint
npx tsc --noEmit
npm run test:unit
npm run build
```

## Contributing

Open a feature PR against `preview` and include screenshots or a short recording for UI changes. Check desktop and mobile layouts and reduced-motion behavior when changing interactions. Use the chapter's content ledger to confirm that new photos, documents and other media are cleared for public use.

After review and integration, the chapter releases the site through a PR to `main`.
