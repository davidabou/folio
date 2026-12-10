---
name: deslop
description: Remove AI-generated slop from recent changes and bring them in line with the codebase's style
---

# Remove AI code slop

Clean up the uncommitted changes, or the unpushed commits if the tree is clean. Only touch lines they added or modified.

## Focus areas

- Comments: keep only those that explain a non-obvious *why*, in the local tone. Remove paraphrases of the code, obvious examples, JSDoc, banners and comments about the change itself.
- Defensive code: no `try/catch` around trusted code. Use `!` when a value is guaranteed; keep `?.` and `??` only where null is real.
- Types: no `any` or `as unknown as`.
- Imports: drop explicit imports of what Nuxt auto-imports (Vue APIs, composables, utils, components).
- Structure: one-line early returns, one-line short ternaries, short plain names, no helper or composable for a single caller.
- Styling: theme tokens (`ink`, `mute`, `rule`, `frame`, `acc`, `paper`) instead of raw colors, the custom classes in `app/assets/css/main.css`, and site-wide Nuxt UI restyling in `app/app.config.ts`.

## Guardrails

- Keep behavior unchanged unless fixing a clear bug.
- Run `bun run lint:fix` then `bun run lint`.
- Keep the final summary concise (1-3 sentences).
