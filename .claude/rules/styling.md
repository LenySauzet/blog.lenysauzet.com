---
paths:
  - "**/*.tsx"
  - "**/*.css"
  - "app/_components/document.ts"
  - "lib/theme/stored-theme.ts"
---

# Styling, tokens and theming

**Tailwind v4 + Shadcn/UI.** No style files, all styling is inline `className`. Use
`cn()` from `@/lib/utils` for conditional merging. The one exception is a surface
made of layered pseudo-elements, which is unreadable as classes: it becomes an
`@utility` in `app/globals.css`, driven by one custom property its component sets,
as `callout-surface` is by `--callout`. Token tables live in
`.cursor/rules/tokens.mdc`; the definitions live in `app/globals.css`. The rules
that neither file makes obvious:

- **The body is set in Geist** (`font-display` in `document.ts`): without it, any text
  that does not name its font falls back to the system font, as the palette, captions and
  callouts once did.
- **`--base-hue` is the only knob.** Every themed oklch token derives from it, syntax
  highlighting included; only the status colours (`--destructive`, `--success`,
  `--warning`) keep fixed hues, since a warning must not turn blue with the accent. Retheming the site is one line, so never hardcode a colour that
  should follow it.
- **Text runs on three tiers**: `--foreground` (headings, `strong`), `--muted-foreground`
  (body copy, `h4`), `--subtle-foreground` (article date, discreet links, card titles,
  `em`). The third is ours, not shadcn's, added per its "Adding Custom Colors" recipe, as
  `--success` and `--warning` were. **Do not substitute an opacity step for it**: an alpha
  composites against whatever surface sits behind the text, so the same tier would drift
  between the page and a card, and it cannot change chroma. The body and third tiers are
  the reference's secondary and tertiary text in both themes (its gray-1100 and 1000).
- **`--primary` is the thematic accent** shared by every active state (primary buttons,
  checked boxes, list markers, the note callout) and by hyperlinks, which `Anchor` takes
  straight from it. Not `--accent`, which is shadcn's muted hover *surface*.
- **Never put `outline-none` on the element that draws its own focus ring.** Tailwind v4
  renamed v3's `outline-none` to `outline-hidden` and gave the old name new behaviour:
  it now sets `outline-style: none` for that element, and the width utilities resolve
  their style from the same variable. `outline-none focus-visible:outline-2` therefore
  computes to `2px none` and paints nothing. Drop it: the browser only draws its default
  ring when `:focus-visible` matches anyway, which is where ours takes over. **It only
  bites an actual `outline`**: `ring-*` is a box-shadow and is untouched by it, which is
  why `MediaPlayer`, `ImageZoom`, `BeforeAfterSlider` and the Sandpack buttons are fine
  as written. Also harmless when the ring lives on a different element (`ui/slider.tsx`
  puts it on the root, `outline-none` on the thumb) or when focus is shown some other way
  (`ui/input.tsx` uses border and shadow, `CopyButton` a background). Grep for it with
  care: `focus-visible:outline-` matches `focus-visible:outline-none` itself.
- **Every framed block rounds its outer corners with `rounded-frame-xl`**, one radius for
  code, tables, images, video, Before/After, slideshows, tweets, cards, `Details`, figure
  panels and sandboxes, unless a container sets `--frame-radius`. A new framed block takes
  it too, never a plain `rounded-xl`, which would not nest.
- **A container sets `--frame-radius` so what it frames nests in its corners**, never
  rounder than itself. `Callout` sets it outright, its own corner being a plain
  `rounded-xl`. A framed block that frames blocks, a tweet or a `Details`, takes
  `frame-container` on itself and `frame-nest` on the region holding the rest: one step
  down, capped at its own corner, so a tweet in a Callout stays concentric. The cap needs
  the two names, a property defined through itself being invalid.
- **Inline code is not syntax-highlighted.** It takes a flat `--code-inline`, because a
  bare identifier tokenises as plain text in any grammar and highlighting only dimmed it
  into the prose. Set in `next.config.ts` via `defaultLang`.

- **A class can be valid to the eye and absent from the stylesheet.** `blur(0)` is
  minified to an invalid `blur()`, and `[prop:value!important]` compiles to nothing: the
  important mark trails, `[prop:value]!`. Tailwind only generates a class written out
  whole in the source, so never assemble one from pieces (`hover:${BEVEL}`). Read the
  computed value before believing a class applied.
- **An anchor lands clear of the island through `scroll-padding-top` on `html`**: 96px
  from `sm`, where the island is pinned to the top, 24px below it, where it sits at the
  foot. One rule for every fragment, a footnote's included; a `scroll-mt-*` on a heading
  would add to it. The reading rail scrolls by its own figure and is not affected.
- **Hatching is the `hatch` utility**, an SVG tile masking `--border`, never a
  `repeating-linear-gradient`: a gradient's hard stops are not antialiased, so a
  diagonal line thickens and thins along its length. Measured as ink per pixel row over
  whole periods, the gradient varied by 23% in Chromium and 32% in WebKit, the tile by
  3.9% and 0%.

## Theming

`next-themes` writes `light`/`dark` as a class on `<html>` (`attribute="class"`,
`defaultTheme="dark"`, `enableSystem`). **Never hardcode `dark` on `<body>` or any
element**: that force-applies dark and breaks the toggle. It was a bug once; don't
reintroduce it. `:root` is light, `.dark` overrides, both in `app/globals.css`.

The theme is switched from the palette, with ⌘D. `<html
suppressHydrationWarning>` plus next-themes' injected script avoids the flash. The
browser chrome takes the body's computed background a frame after the theme or the accent
changes, since the accent rotates `--base-hue`, which tints it, converted to hex (`hexOf`)
as not every browser reads `oklch()` there. `ThemeColor` renders that
meta itself: the viewport export's would be written back by Next on every navigation.
`scroll-padding-bottom` keeps a focused element clear of the island at a phone's foot and
of a post's fade.

## Status pages

`app/not-found.tsx`, `app/error.tsx` and `app/global-error.tsx` share
`app/_components/StatusPage`: the status as a hairline outline of Departure Mono (stroked
at twice its width, then covered by the same text in `--background`, so only the outer
half shows and no inner contour crosses), fading out above the serif title, a paragraph of
copy, and hatched bands at the page's sides on a wide screen. Home comes first and any
button after it, so the arrow points away. The error pages call `retry()`, not `reset()`:
it fetches the failed segment again. The 404 drops the canonical and `og:url` it would
inherit, or every broken link would name the home page as its own. A slug no post has
gets the root 404, posts being fully static (`dynamicParams = false`), so a per-post
`not-found` would never render.

**`global-error.tsx` replaces the root layout**, so it brings the layout's fonts and body
classes (`app/_components/document.ts`, shared with the layout) and applies the stored
theme (`themeOf`) and accent itself. It does so in a layout effect: Next renders it on
the client after the crash, where an inline script never runs. The same holds on the
way back: when `retry()` succeeds, React strips `<html>` as the root layout takes it
again, so `StoredHue` repaints the accent on every mount of that layout.
