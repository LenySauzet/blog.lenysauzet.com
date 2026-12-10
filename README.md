<div align="center">
  <img src="app/icon.svg" width="56" height="56" alt="">
  <h1>The Blog of Lény Sauzet</h1>
  <p><em>Essays &amp; experiments at the frontier of the web.</em></p>
  <p>
    <a href="https://blog.lenysauzet.com">blog.lenysauzet.com</a> ·
    <a href="https://lenysauzet.com">Portfolio</a> ·
    <a href="https://blog.lenysauzet.com/rss">RSS</a>
  </p>
</div>

<a href="https://blog.lenysauzet.com"><img src="https://cdn.lenysauzet.com/portfolio/projects/blog/readme-loop.webp" alt="The blog: an article, its figures and its reading rail"></a>

Articles about web development, shaders, real-time 3D, creative coding and software
engineering, written to build intuition through interactive experiences and
playgrounds: the reader changes a value and watches the idea move.

## Features

- 🧪 **Interactive playgrounds**: shaders on a WebGL 2 engine, diagrams drawn over
  tested geometry, charts, and live code the reader edits and runs.
- ✍️ **Rich articles in MDX**: callouts, footnotes, math, highlighted code, images with a
  lightbox, before and after sliders, slideshows, videos and embedded posts from X.
- 🔎 **A command palette** (⌘K or Ctrl+K) to search every article, switch the theme and
  copy the current page's link.
- 🎨 **One accent colour** the reader picks, from which every colour on the site derives,
  in both themes.
- 🏝️ **A dynamic island** that announces what happens and previews a link before it is
  followed.
- 📏 **A reading rail**: a ruler down the side that marks where the reader is, names
  each section on hover and travels there on a click.
- 🤖 **Readable by machines**: each article as plain Markdown, an RSS feed, an
  `llms.txt` and structured data.
- 👀 **A view counter** per article, without a cookie.

[`/posts/design-system`](https://blog.lenysauzet.com/posts/design-system) shows every
component an article can use.

## How it works

```mermaid
flowchart LR
  mdx["content/*.mdx"] -- "next build" --> pages["Static pages on Vercel"]
  cdn[("Cloudflare R2<br/>cdn.lenysauzet.com")] -- "image sizes" --> pages
  reader([Reader]) --> pages
  reader -- "media" --> cdn
  pages -- "/api/views" --> redis[("Upstash Redis")]
  pages -- "/api/supporters" --> bmc["Buy Me a Coffee"]
  pages -- "/api/link-preview" --> web["Linked pages"]
```

- **An article** is a file in `content/`, its metadata a JavaScript export beside the
  text. The build compiles it with its components (`mdx-components.tsx`), highlights its
  code with Shiki and measures its images on the CDN, so every page ships prerendered.
- **A figure** is a component from `components/figures/`: one frame and caption for
  all, a shared toolbox for drawn figures, one WebGL engine for shaders
  (`lib/shader/engine.ts`), and its logic in pure, tested modules.
- **Colour** comes from one hue (`--base-hue`) and an accent: every token derives from
  them, so a theme or an accent switch recolours the whole page, figures included.
- **Three small routes** run on request: the view count, the supporters and the link
  previews, which only fetch hosts an article links to.

## Built with

| Product | What it does here |
|---|---|
| [Next.js 16](https://nextjs.org) | The App Router and MDX, every article prerendered |
| [Vercel](https://vercel.com) | Hosting and the three routes |
| [OGL](https://github.com/oframe/ogl) | The WebGL 2 engine under every shader |
| [Recharts](https://recharts.org) | The charts |
| [Sandpack](https://sandpack.codesandbox.io) | Live code in an article |
| [Shiki](https://shiki.style) | Code highlighting, themed with the site's tokens |
| [Cloudflare R2](https://developers.cloudflare.com/r2/) | Images and videos, behind `cdn.lenysauzet.com` |
| [Upstash Redis](https://upstash.com) | The view counter |
| [Buy Me a Coffee](https://buymeacoffee.com) | The supporters thanked at the end of an article |

Plus React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Motion, Zustand and Vitest.

## Getting started

### Prerequisites

- [Bun](https://bun.sh) 1.4 or later, and Node.js 24 or later, which Next.js runs on
- Optionally, [portless](https://portless.sh), to serve the blog at
  `https://blog.lenysauzet.localhost` instead of a port

### Setup

```bash
git clone https://github.com/LenySauzet/blog.lenysauzet.com.git
cd blog.lenysauzet.com
bun install
cp .env.example .env.local
bun dev
```

The blog runs on [localhost:3000](http://localhost:3000). With portless installed, run
`portless` instead.

### Environment

Every variable is optional.

| Variable | What it does |
|---|---|
| `BMC_TOKEN` | Lists the Buy Me a Coffee supporters; without it the list is empty |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Counts the views; without them an article shows none |

## Scripts

| Command | What it does |
|---|---|
| `bun dev` | The development server |
| `bun run build` | A production build |
| `bun start` | Serves the production build |
| `bun lint` | ESLint |
| `bun run type-check` | Generates the route types, then runs TypeScript |
| `bun run test` | Vitest, once (`bun test` is Bun's own runner and will not work) |
| `bun run test:watch` | Vitest, on every change |
| `bun run tweet-videos` | Copies the videos of embedded posts on X to the CDN |

CI runs lint, types, tests and the build on every pull request.

## Project structure

```
app/
├── _components/         # The shell: island, palette, home page, status pages
├── posts/[slug]/        # An article, its rail, its footer and its Markdown twin
└── api/                 # Views, supporters and link previews
components/
├── prose/               # What an article writes with: callouts, tables, footnotes
├── media/               # Images, videos, slideshows, embedded posts
├── figures/             # The frame, the toolbox, the shader component, every figure
├── controls/            # Sliders, toggles and form fields
└── ui/                  # shadcn/ui primitives
content/                 # The articles, one .mdx file each
lib/
├── posts/               # Reading, sorting and serving the articles
├── shader/              # The WebGL 2 engine
├── commands/, search/   # The palette's commands and its search
└── ...                  # Media, geometry, theme, services and shared helpers
```

[`CLAUDE.md`](CLAUDE.md) holds the conventions, and `.claude/rules/` the details by path.

## License

The code is under the [MIT License](LICENSE). The articles in `content/` are under
[CC BY-NC 4.0](content/LICENSE).
