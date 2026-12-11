<div align="center">

# ◐ folio

**My corner of the internet: projects, writings, and a sky that keeps time.**

[**folio.abou.dev**](https://folio.abou.dev)

[![Check](https://github.com/davidabou/folio/actions/workflows/check.yml/badge.svg)](https://github.com/davidabou/folio/actions/workflows/check.yml)
![Nuxt](https://img.shields.io/badge/Nuxt_4-00DC82?logo=nuxt&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000?logo=bun&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-06B6D4?logo=tailwindcss&logoColor=white)
![Deployed on Vercel](https://img.shields.io/badge/Vercel-000?logo=vercel&logoColor=white)

</div>

---

## ✦ Highlights

- **A live eclipse.** The hero renders the Sun's corona with a WebGPU shader, and counts down to the next total solar eclipse, computed in the browser with [astronomy-engine](https://github.com/cosinekitty/astronomy).
- **Tonight's Moon.** The layout shows the current Moon phase and when the next quarter comes.
- **A catalogue of projects.** Search, sort and filter by tag; hover a row and its screenshot follows the cursor.
- **Writings.** Long-form articles with a table of contents, reading time and photo plates that open in a lightbox.
- **Small touches.** Hover and typing sounds synthesised with the Web Audio API (mutable), and a light/dark switch that spreads from the button with a view transition.
- **Edited in place.** Content is plain Markdown and JSON, editable from the site itself through [Nuxt Studio](https://nuxt.studio).

## ✦ Stack

| | |
| --- | --- |
| Framework | [Nuxt 4](https://nuxt.com) · [Vue 3](https://vuejs.org) · TypeScript |
| Content | [Nuxt Content](https://content.nuxt.com) · [Nuxt Studio](https://nuxt.studio) |
| UI | [Nuxt UI](https://ui.nuxt.com) · [Tailwind CSS 4](https://tailwindcss.com) · [Motion](https://motion.dev/docs/vue) |
| Images | [Nuxt Image](https://image.nuxt.com) |
| Runtime | [Bun](https://bun.sh) |
| Hosting | [Vercel](https://vercel.com) |

## ✦ Getting started

```bash
bun install
bun run dev        # http://localhost:3000
```

| Script | |
| --- | --- |
| `bun run dev` | Start the dev server |
| `bun run build` | Build for production |
| `bun run generate` | Build a static site |
| `bun run preview` | Preview the production build |
| `bun run lint` | Lint with ESLint (`lint:fix` to fix) |
| `bun run typecheck` | Typecheck with vue-tsc |

Every pull request is linted, typechecked and built by [GitHub Actions](.github/workflows/check.yml).

## ✦ Content

```
content/
├── index.md              # home
├── projects.md           # /projects
├── writings.md           # /writings
├── 1.projects/*.json     # one file per project
└── 2.writings/*.md       # one file per article, served under /writings/
```

A project is a JSON file:

```json
{
  "name": "Pmdr",
  "description": "A minimalistic Pomodoro timer.",
  "url": "https://pmdr.abou.dev",
  "github": "https://github.com/davidabou/pmdr",
  "screenshotUrl": "/images/projects/pmdr.png",
  "date": "2026-05-30",
  "tags": ["nuxt", "typescript", "open-source"],
  "featured": true
}
```

An article is Markdown with frontmatter; `featured: true` puts it on the home page:

```md
---
title: Operation Total Eclipse
description: Cutting a holiday short and driving to a Spanish desert.
date: '2026-12-07'
tags: [astronomy, eclipse]
featured: true
---
```

Photos go in `public/images/`, and articles lay them out with the `::photos` component.

<div align="center">

---

<sub>Made by [David Abou](https://folio.abou.dev), stargazer on the side.</sub>

</div>
