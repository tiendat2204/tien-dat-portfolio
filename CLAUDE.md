@AGENTS.md

# Project

Personal portfolio and shadcn component registry (https://tiendat.work). Next.js 16 App Router, React 19, TypeScript, Tailwind, GSAP, Lenis, MDX. Package manager: pnpm.

# Commands

- Dev: `pnpm dev` (a second dev server needs `-p <port>`)
- Types: `npx tsc --noEmit`
- Lint: `npx eslint <files>`. A whole-repo `eslint .` can run out of memory, so lint the files you changed; `pnpm build` runs it anyway.
- Unit tests: `pnpm test:unit`
- Build: `pnpm build`. Build and dev share `.next`; if dev starts returning 404s, `pkill -f "next dev"; rm -rf .next`.

# Registry (src/registry)

- Components are listed in `src/registry/registry-components.ts`, examples in `registry-examples.ts`. Docs live in `src/content/components/*.mdx`.
- After any registry change run `pnpm registry:build`, then `npx eslint --fix src/__registry__/index.tsx`. It rewrites the committed `public/r/*.json`, `registry.json` and `src/__registry__/*`.
- `tests/registry/public-registry.test.ts` fails when `public/r/*.json` is stale.
- Registry files must stay self-contained: no imports from the site outside `@/components/ui`, `@/lib/utils` and sibling registry files.

# Design rules (the owner insists on these)

- Rounded, after Apple iOS, Glassy UI and Rex (since 2026-12-25; no square frames, `+` corner marks, full-bleed rules or hatch rails). Doto dot-matrix titles, IBM Plex Mono body, zsh-style `$` prompts stay.
- Each page section is a solid `tile` (20px radius, 16px gaps). Glass (`glass-bar`, `glass-panel`, `glass-pill`) is only for what floats: header, home panel, contents, ⌘K. The ground behind the tiles is a WebGL scene of paper-cut land and dot water (`src/lib/ground`, since 2026-12-26): it loads after the page is idle, only from 880px wide, draws only where no `.tile` or `.glass-panel` covers it, and stops after 20s without input. Keep the panel solid: a real blur over it is redone every frame. Inner corners are smaller than outer ones; option switches use `segmented`. Every raised pill (current page, chosen option, small button) uses the `--pill` tokens in `globals.css`; `diagram.css` repeats them for SVG.
- Every page shares one frame (`src/components/page-frame.tsx`, `src/lib/frame.ts`): one max width, the header always on top. A second header row lists the page's sections once you scroll (`section-bar.tsx`, `src/data/page-sections.ts`). From 1280px a pinned profile panel sits on the left and glides down when that row opens. It looks the same on every page.
- /projects: one pinned section per project, with a CSS-only SVG diagram driven by the `--p` scroll progress variable (`src/components/projects/diagram`). Each project has its own two hues, set in `diagram-slot.tsx`; use `--dg-accent` and never a fixed colour. Real tech logos and facts only.
- Check visual changes in a browser at 1280 and 390 wide, in both themes.

# Workflow

- Client components import `src/data/basics.tsx`, never `src/data/resume.tsx` (it brings every icon along; `tests/performance/client-data.test.ts` checks).
- Commit by pathspec. Leave untracked `AGENTS.md` and `public/icons/codex-icon.svg` / `copilot-icon.svg` alone.
- Deploy is pushing `main` (fast-forward from the feature branch) after `tsc`, `pnpm test:unit` and `pnpm build` pass.
- Lenis owns scrolling: native `window.scrollTo` smooth jumps get overwritten, use `lenis.scrollTo`. Lists inside popovers need `data-lenis-prevent`.
