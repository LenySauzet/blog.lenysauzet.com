# blog.lenysauzet.com

The blog of [Lény Sauzet](https://lenysauzet.com): software and AI, explained with
figures the reader can play with. Live at **[blog.lenysauzet.com](https://blog.lenysauzet.com)**.

[![The blog](https://cdn.lenysauzet.com/portfolio/projects/blog/cover.jpg)](https://blog.lenysauzet.com)

## What's inside

- **Posts in MDX**, statically generated, each also served as plain Markdown at
  `/posts/<slug>/index.md`, with an RSS feed and an `llms.txt`.
- **Interactive figures**: a WebGL 2 shader engine, diagrams drawn over tested geometry,
  charts, and live code the reader can edit and run.
- **A command palette** (⌘K or Ctrl+K) to search posts, switch the theme and pick the
  accent colour every colour on the site derives from.
- **A dynamic island** that announces what happens, and a reading rail that follows the
  article's headings.
- **A view counter** per article, on Upstash Redis, with no cookie.

`/posts/design-system` shows every content component in use.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Motion, OGL,
Recharts and Sandpack, run with Bun, tested with Vitest, deployed on Vercel. Media lives
on Cloudflare R2 behind `cdn.lenysauzet.com`.

## Running it

```bash
bun install
cp .env.example .env.local   # every variable is optional
bun dev                      # http://localhost:3000
```

| Variable | Without it |
|---|---|
| `BMC_TOKEN` | The Buy Me a Coffee supporters list is empty |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Articles show no view count |

Before a pull request, run what CI runs:

```bash
bun lint && bun run type-check && bun run test && bun run build
```

`bun run test`, not `bun test`, which is Bun's own runner.

## Layout

```
app/          routes; app/_components is the shell every page shares
components/   what several places use: prose, media, figures, controls, ui
content/      the posts, one .mdx file each
lib/          logic by domain: posts, media, shader, commands, search, services
```

[`CLAUDE.md`](CLAUDE.md) holds the conventions, and `.claude/rules` the details by path.

## License

The code is under the [MIT License](LICENSE). The posts in `content/` are under
[CC BY-NC 4.0](content/LICENSE).
