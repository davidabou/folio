# folio

Personal portfolio built with Nuxt, Nuxt Content and Nuxt UI.

## Development

```bash
bun install
bun run dev        # http://localhost:3000
```

## Production

```bash
bun run build      # server build
bun run generate   # static build
bun run preview    # preview the build
```

## Content

- `content/*.md`: pages (`index.md`, `projects.md`)
- `content/1.projects/*.json`: projects
- `content/2.writings/*.md`: writings, served under `/writings/`
