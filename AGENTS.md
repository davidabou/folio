# AGENTS.md

David Abou's portfolio, live at [folio.abou.dev](https://folio.abou.dev). Nuxt 4, Nuxt Content, Nuxt UI, Tailwind CSS 4 and motion-v, run with Bun and deployed on Vercel.

## Commands

```bash
bun install
bun run dev          # http://localhost:3000
bun run lint:fix     # then bun run lint
bun run typecheck
bun run build
```

- Run `bun run typecheck`, never `bunx nuxt typecheck`: on Windows, `bunx` tries to install Nuxt's type-generation script as a package and fails.
- Before calling a change done, run lint and typecheck. CI runs lint, typecheck and build on every pull request.

## Layout

- `content/`: the site's text. `index.md`, `projects.md` and `writings.md` are pages, `1.projects/*.json` holds one project per file, `2.writings/*.md` one article per file, served under `/writings/`. Schemas live in `content.config.ts`.
- `app/pages/[...slug].vue`: the only page, it renders every content page.
- `app/components/content/`: the MDC components Markdown calls (`::hero`, `::projects`, `::writings`, `::photos`, `::contact`, `:peek`).
- `app/utils/`, `app/composables/`: shared helpers, auto-imported.
- `app/types/`: global type declarations the libraries lack (WebGPU).
- `public/images/`: project screenshots and article photos.

## Code

Code style, comments and styling conventions live in the `deslop` skill (`.agents/skills/deslop`): follow it, and run it on recent changes before committing.

## Design

- Square corners and hairline borders (`border-rule`, `border-frame`).
- Every animation respects reduced motion: `prefersReducedMotion()`, motion-v's `useReducedMotion()` or Tailwind's `motion-reduce:`.
- Images go through `NuxtImg`. When an image has a `width` and CSS caps its height, add `w-auto h-auto` or it stretches.

## Git

Conventional Commits with a scope when one fits: `feat(photos): …`, `refactor(eclipse): …`, `ci: …`.
