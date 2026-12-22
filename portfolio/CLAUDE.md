# Portfolio — CLAUDE.md

Personal portfolio site. The design source of truth lives in Figma; this repo is the code implementation of those designs. The primary workflow is **Figma → code**: use the Figma MCP tools to inspect designs, then implement them here.

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | React 19 + TypeScript |
| Build | Vite 8 |
| Routing | React Router v7 (`BrowserRouter`) |
| Styling | Plain CSS files co-located with components/pages (no Tailwind, no CSS-in-JS) |
| Package manager | npm |
| Animation | GSAP (page transitions, landing entrance); `motion` (only `PixelDSLite` on /play) |

## Project Layout

```
portfolio/               ← you are here (app root)
├── .claude/
│   └── agents/
│       └── design-audit.md
├── public/              # Static assets (icons.svg, favicon-32/64.png, apple-touch-icon.png, CNAME, 404.html)
├── src/
│   ├── assets/images/   # All raster/vector assets (PNG, SVG)
│   ├── components/      # Shared UI (Navbar.tsx + Navbar.css)
│   ├── pages/           # Route-level pages (Home.tsx + Home.css, About.tsx)
│   ├── App.tsx          # Router config
│   ├── App.css
│   ├── index.css        # Global reset/base (body bg only)
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## Architecture

The portfolio uses a hybrid layout model:

- **Home page (`/`)** — the v4 overhaul's "Landing" frame (`2506:971`, 1648×1024; Main `2509:1391` at x 87, y 243): no sidebar. An Open Sans 28 intro (two rows of phrases, each followed by its own image chip), a horizontal carousel (`2509:1407`; `components/HorizontalCarousel.tsx`: native overflow-x scroller + horizontal Lenis, wheel→sideways, mouse drag/throw, arrow keys) of 393×292 slides 51 apart, and a fixed bottom icon navbar whose About and Play buttons open a tab over the landing (routing comes later); pressing the open tab's button again, Home, a press anywhere off the panel and navbar, or Escape closes it. Slides (Figma order): Findy, Rocket Copilot (the one 473×292 slide, `2522:77657`), Streets Enterprise System, Design 4 Access (clip scaled 1.15 so its lockup is Figma's 290 wide), Memento, Aura (`CAROUSEL_LEAD` + `LANDING_ORDER` in Home.tsx) as caption-less `WorkCard`s. **Entrance**: once the page is ready (`useStagedReveal` in `lib/pageReady.ts`) the intro fades up 8 (0.55s), then 0.18s later the carousel fades up 12 and the navbar fades (0.6s; the navbar only fades, since GSAP y would override its centring translateX). **Streets Brand System is disabled**: no card (out of `LANDING_COLUMNS`, so no carousel slot or Up Next), `/work/streets-brand` redirects to `/`; `pages/StreetsBrandSystem.tsx` and its `WORKS` entry are kept for later. **Sizes are Figma px × `--lu` = 100vw/1648 (uncapped, floored at 900px's scale)**, so the carousel always shows three whole cards and 149 of the fourth at any window size, as the frame does. Don't switch `--lu` back to a height-aware or capped unit: that changes how many cards fit. **Scrolling only drives the carousel**: while Home is mounted `<html>` has `landing-scroll-lock` (no document scroll either way, `touch-action: none`), the landing is exactly one viewport tall, and `<HorizontalCarousel captureScroll>` takes every wheel/trackpad/touch input on the page (Lenis `eventsTarget: window`, `syncTouch`) plus the scroll keys (arrows, Page Up/Down, Space, Home/End). Findy (`2509:1412`) plays `findy-work-loop` (`FINDY_LOOP_VIDEO`, the cyan/periwinkle gradient with the Apple | accessibility lockup baked in, 1038×584) and Rocket plays `rocket-work-summary` (`ROCKET_SUMMARY_VIDEO`, 946×584 = 2x its 473×292 slot, 13.27s); both are single clips with no pixel reveal, set in `WORKS` so Up Next shows them too (`.rl-upnext-artwork > video` fills the box). **No pixel reveal** (removed 2026-12-22): every card, on the landing and in Up Next, plays one clip (`WORKS[key].video`) with no hover swap; the pixel cuts, the old Findy phone clips and the Rocket sparkle clip are in `assets/archive/`, and `components/PixelRevealMedia.tsx` is kept but unused. Design 4 Access keeps `d4a-work` (scaled 1.15 and nudged 2.2% right on the video, `Home.css`); a newer `UWAccessComputingLoop` cut (`d4a-work-loop`, `d4a-cs-hero-uw-loop`) was tried and reverted, and sits in `assets/archive/`. The gradient card `2509:1411` that sat in slot 1 earlier was Findy's artwork draft, since moved out of the carousel; don't re-add it. **Work card hover** (every `WorkCard`, `Home.css`): no tilt; the card lifts (8 × `--lu` on the landing) and the case study name (Inter, 18 × `--lu`) slides down from under its bottom edge 0.06s after the lift (`.work-card-hover-title`, clipped at the card's bottom edge); cards that still show a caption skip it. The carousel's 56 × `--lu` bottom padding (offset by a negative margin) is room for that name inside the clipping scroller. Intro chips lift 3 × `--lu` and tilt ±1° on hover (the old work-card tilt, alternating in reading order: chips 1 and 3 −1°, 2 and 4 +1°, 0.45s). Only the two-headed bull chip (3, `2510:1485`) does anything on click: it is a `<button>` that opens its **artifact card** (`components/ArtifactCard.tsx` + `.css`, Figma `2550:1307`: 339 wide, padding 32/24, a 133 statue + 15 + a 143 label column of 10 italic meta, 16 bold title, 10 place, 10/15 #6b6b6b note; the chips' white card and shadow). It is fixed to the viewport, 54 above the chip and 16.14 right of its left edge (placed from the chip's layout box, so its hover tilt doesn't move it), z 8, rendered right after the intro so Tab reaches it. It grows out of the chip (origin at the chip's centre, 90% → 100% on the snappy spring from `lib/springs.ts`, 6px blur fade, then the statue and text rise 4 out of a 3px blur 40ms apart) and closes in 0.17s back toward it; the chip stays lifted while it's open. Closes on the chip, a press anywhere outside it, Escape, or opening a navbar tab. **The statue is a turntable**: 8 views 45° apart around the vertical axis, shown one at a time (a stepped turn, never a spin), holding 0.7s each (first step 0.65s after opening, so it opens on the front view). Press and hold (or keyboard focus) keeps it in place; dragging steps one view per 16 Figma px (right turns the front to the right, i.e. back through the views); arrow keys step it (`role="slider"`, 0–315°). A step cuts to the new view while the old one fades out under it in 0.14s. Reduced motion: no auto-turn. Views come from one sprite, `landing-bull-views.webp` (4 × 266×164 lossless, Figma's crop baked in): 0° is the original photo; 45° and 90° were generated from it (Canva, image-to-image) and aligned to it by the volute rosettes (scale from the rosette rows' spacing, turning axis x 463, upper rosette y 461 in the 918×618 original) with the stone's per-channel mean and spread matched; 135° is the 45° view mirrored about the axis. The capital's two-fold and mirror symmetry make 180–315° repeat 0–135°. Regenerate the sprite the same way if a view changes. The navbar is `components/LandingNavbar.tsx` (+ `.css`), Figma component set "Navbar" `2530:165` (State = Default / Hover Home / Hover About / Hover Play; the Landing frame holds a Default instance): Lucide house / user-star / dices (`nav-icon-*.svg`, 20×20, drawn as CSS masks so the #aaa stroke can recolour) in 44×44 containers (padding 12), bar 224.16×76 (padding 16 / 20.48), 35 above the bottom, kept centred (Figma's x 715 wasn't re-centred when it grew). Hover (after the Marked "Motion" collection): the tile lifts 3 and scales 1.06 on a sampled spring (`--spring-snappy`, 500/30), fills #ECF2FE (the Figma hover variants' fill), ring and glow go #4F7CDE, the glyph goes #4F7CDE and pops ×1.1 with its own gesture (house up 1.5, user-star −10°, dices 18°) on `--spring-bouncy` (420/22); a 12×4 #4F7CDE bar 6 below the row follows the pointer, its leading edge springing ahead of the trailing one so it stretches between tiles; press squashes to 0.94. The page name tag (Figma "Navbar Home Alt" `2535:363`: plain Open Sans 12 #aaa text, no fill, stroke or shadow; padding 4/10, 24 tall) sits centred over the hovered tile, 7 above the bar (`.landing-navbar-tag`, shown by the `:hover + .landing-navbar-tag` sibling rule, so it needs no JS): it pops 4 up on the snappy spring from scale 0.92 and a 2px blur as it fades in, 0.04s behind the tile, and drops out in 0.12–0.16s. The navbar is `overflow: visible` so the tags can sit outside it. Reduced motion: colour only, tags just fade. Keep the Figma set in sync when these change. **Tabs** (`components/LandingTab.tsx` + `.css`, content in `lib/landingTabs.ts`; Figma About `2542:962`, Play `2542:1107`): one 1232×812 panel (rgba white 98%, 5 blur, radius 14.08, the tiles' ring shadow; padding 32), centred with the navbar and 43 above it (x 208 in code, since the navbar is centred and Figma's sits 3 right), shrinking on short windows with a 58 top margin; z 9 under the navbar's 10 so it opens from behind the icon. Breadcrumb "Home › [seal chip] About Me / Play" (Home is a label, not a link), a 286 bio, and for About three photo columns (228/326/264, the old About page's photos and crops) that scroll on their own (`data-lenis-prevent`). While a tab is open the carousel is `paused` (Lenis stopped, drags and scroll keys ignored). Motion, after the Marked "Motion" refs (stretchy dock, search field folding into its icon), kept deliberately small: open rises 12 from 96% toward its icon (transform-origin at the icon) on the snappy spring, fading in from a 6px blur (0.22s); switching keeps the panel, gives it a 99%→100% stretch from the new icon and fades the new content up from a 4px blur; close drops 8 to 97% and fades out in 0.18s; a press mid-flight starts the other motion from where it is. Reduced motion: fades only. The About photos preload when the landing is idle. The old two-column sidebar landing (`2217:57984`) is replaced; About, Art and Play still use `SidebarPage`. The old hero collage and About section are archived in `src/archive/`.
- **Case studies (`/work/:slug`)** — Each project gets its own tab/route. Format is similar to the home sub-sections but with a case-study-specific hero and content layout. Like the landing, they simply scroll: no scroll-triggered pop-in/fade-up reveals (the old `data-reveal` system was removed). Only diagram arrow-draws and stat count-ups still animate on scroll.

### Main Margins

All sections below the hero/landing frame share a consistent horizontal margin: 204px side margins around a 1240px content area, out of the 1648px-wide Figma frame (Works/About/Gallery — node `231:9275`, `679:2445`, `696:2411` in "Portfolio-v4", fileKey `Gh9WW3Dl4tQc40mRzkvwVv`). The hero section itself (`cs-hero`, `hero`) spans the full 1648px width with no horizontal padding. Node `63:69` is the "Findy Case Study" frame, not the Landing frame — don't use it as the margin source.

## Routes

| Path | Component | Status |
|---|---|---|
| `/` | `pages/Home.tsx` | Implemented (Work, Gallery & About are sections within; Gallery is a placeholder) |
| `/work/:slug` | `pages/CaseStudy.tsx` | To implement |

## Design System

Core tokens live in `:root` in `src/index.css` — use them instead of hardcoding.

### Canvas (page background)
- Source: the Figma **Background** component (`2172:2667`, first child of the Landing frame).
- Fill: `--color-canvas` = `#ffffff`.
- Plus Figma's **noise effect** (monotone `rgb(242,240,230)` @ 50%, size 0.5, density 1). CSS has no noise effect, so it is baked into `src/assets/images/canvas-noise.png` (256px tile shown at 128px → 0.5px grains). The tile is derived from Figma's 2x render of the component (`download_assets` `defaultScale: 2`): each pixel's alpha is solved from its distance from white toward the noise colour, so mean and grain match Figma's render. Regenerate it the same way if the noise spec changes.
- Painted **once, on `body`** in `index.css` so it propagates to the whole viewport. Pages (`.landing`, `.fcs-page`, `.case-study`) must stay transparent — never give a page shell its own background or a second noise layer (the noise is translucent, so stacking darkens it).
- **Paper grain** (`body::before` in `index.css`, added 2026-12-21 for a paper-like feel modelled on rachelchen.tech): a fixed, `z-index: -1`, `pointer-events: none` layer of SVG `feTurbulence` fractal noise (baseFrequency 0.7, 4 octaves, greyed by a colour matrix to 1.3 × R + 0.25), tiled at 240px, `mix-blend-mode: multiply` at 18%, on top of the Figma noise tile. Measured at DPR 2: grain std 3.43 (reference 3.34), mean luminance 248.3 (2.7 below the plain canvas, warm tint kept). It sits behind all content, so media, cards and text are untouched (verified pixel-identical). Tune only its opacity/matrix; don't add a second grain layer (stacking darkens). Fixed bars with `backdrop-filter` (the case-study top navbar) blur it into a smooth band.
- Retired: the 25px grid-line pattern, the `#D9D9D9`/`#f7f7f7`/`#f7f7f5` page fills and the old `rgb(235,225,216)` @ 55% noise.

### Colors
- Canvas: `--color-canvas` `#ffffff` + noise (see above)
- Black: `#000` / near-black text: `rgba(0,0,0,0.65)`
- White fills: `#fff`
- Case-study accents are per project (e.g. Rocket Lawyer red `#991b1d`, Findy blue `#205dfd`)

### Typography
- **Headings**: `--font-heading` = `'Open Sans'` **Bold (700)**. This replaced `'Peace Sans'` everywhere on the landing and case studies. Exceptions kept at Regular (400) per Figma: case-study org name, research callouts, and "Up Next" headings/card titles.
- **Body / UI text**: `--font-body` = `'Open Sans'` (Regular 400, SemiBold 600 for labels/tabs). Some older rules still list `'Open Sauce Sans'` first; it is not loaded, so they render in Open Sans.
- **No pixel fonts** (removed 2026-12-21): everything that used Pixelify Sans (`--font-pixel-display`) or Pokemon Pixel (`--font-pixel`) — sidebar titles, status labels and nav headings, the case-study top navbar and nav, footer links, DS screen text, cursor labels — now uses `--font-body` (Open Sans). The tokens, the Pixelify Google Fonts load and the Pokemon Pixel `@font-face` are gone; `PokemonPixel.ttf` is in `assets/archive/`. Don't reintroduce them.
- Google Fonts (`index.html`) loads only what rendered pages use: Open Sans 400/600/700 + 600 italic, and JetBrains Mono 500 (Rocket carousel chips). Anton, IBM Plex Mono, Tiro Tamil and the PP Kyoto faces were removed as unused.
- `'Peace Sans'` is still declared but only used by the legacy `CsTopbar` on `/alt`.

### Design Language (from Figma)
The design deliberately mimics a Figma canvas aesthetic:
- **Dashed borders** (`border: 2px dashed #000`) on cards and the tagline box
- **Corner dots** — small `8px` (hero) or `12px` (project frames) solid green (`#18671F`) squares at corners, positioned with `position: absolute`
- **Pill tags** — rounded badges with inset box-shadow stroke (`inset 0 0 0 2px rgba(0,0,0,0.5)`) instead of real borders
- **Inset box-shadow** used universally for borders so they don't affect layout dimensions
- **Frame labels** — small `"Frame 01"` captions above project cards, like Figma frame names

### Spacing / Sizing
Pixel values in CSS are **taken directly from Figma** — do not round or adjust unless necessary. Absolute positioning is the norm for hero and project sections (the layout is canvas-like, not flex-flow).

## CSS Conventions

- Each page/component owns its CSS file: `Home.css` alongside `Home.tsx`, `Navbar.css` alongside `Navbar.tsx`.
- No global utility classes — styles are scoped by component class names.
- `index.css` is kept minimal (body background only).
- Font stacks always list the custom font first, then web-safe fallbacks.
- Use `box-shadow: inset 0 0 0 Npx color` for strokes/borders that must not affect layout.
- Use `pointer-events: none` on purely decorative elements (stars ring, blur backdrop).

## Component Patterns

### Small presentational components
Stateless helpers (e.g. `CornerDots`, `AuraCard`, `FindyCard`, `MementoCard`) are defined in the same file as their page and exported only if reused elsewhere.

### Case-study design system (Figma Portfolio-v4 variables + text styles; set by the Findy case study, node `1657:154223`)
All case studies share `pages/FindyCaseStudy.css` (despite the name) — change the **base classes**, not per-page overrides, so every case study stays consistent. Tokens are in `index.css` (`--color-surface-figure`, `--color-border-figure`, `--color-text-muted/subtle`, `--color-divider`, `--color-accent-blue`, `--radius-2xs…pill`, `--shadow-raised/media`, `--leading-md/lg`, `--case-section-gap` 56, `--case-pad-y` 100, `--case-column` 900).

| Figma text style | Spec | Classes |
|---|---|---|
| Heading/Large | Open Sans Regular 32 / 44px | `.fcs-title`, `.fcs-section-heading`, `.fcs-subsection-heading` |
| Heading/Card | Regular 20 | `.rl-upnext-title`, value-prop titles |
| Heading/Up Next | Regular 32, lh 1.2, −2% | `.rl-upnext-heading` |
| Heading/Stat | Bold 24, page accent (`--case-accent`) | `.fcs-stat-num` |
| Label/Eyebrow | SemiBold 16, lh 1.2, −2%, uppercase, 50% | `.fcs-section-label`, `.fcs-tag-label`, `.fcs-card-label`, sidebar tabs/back |
| Body/Reading | Regular 16 / 32px | `.fcs-section-body`, `.fcs-role-text` |
| Body/Meta | Regular 16, lh 1.2, −2% | `.fcs-tag-value` |
| Body/Stat | Regular 16 / 28px, 75% | card body text |
| Caption/Figure | SemiBold 14, lh 1.2, −2%, 50% | `.fcs-media-card-label` |
| Label/Small | Regular 12 (75% or 50%) | `.fcs-chip`, `.fcs-stat-label` |

- **Figures** (`.fcs-media-card`): grey wash `--color-surface-figure`, 1px `--color-border-figure`, **square corners**, padding 32/24, gap 24, caption first.
- **White cards** (`.fcs-card`): surface, 1px `--color-border-subtle`, radius 8, `--shadow-raised`, padding 32/24. Stats bar (`.fcs-stats`): radius 20, `--shadow-media`.
- **Chips** (`.fcs-chip`), **dividers** (`.fcs-divider`, 2px, 20% black), **icons** (`.fcs-icon` images: Material Symbols glyphs exported from Figma as outlined SVGs `cs-icon-*.svg`, padded to their Figma text box — 24×29 or 32×38 `--lg`; export new ones the same way rather than using an icon font).
- **Rhythm**: 56px between sections and from header to first section (`.fcs-section` padding-top; the last child's margin never stacks); 16px between elements within a section; header internals gap 32.
- **Sidebar nav** (`.fcs-nav*` in `FindyCaseStudy.css`, shared by every case study): the landing sidebar navbar's system adapted (`components/SidebarNav.css`): a "< back" row in Open Sans 12 (the `<` is a CSS `::before`; the old `cs-back-arrow.svg` is in `assets/archive/`), 43 below the sidebar's top padding (y=143) and 4 above the sections, then numbered rows "01 background"… (CSS counter, tabular figures; Open Sans 12 lowercase, number + label 8 apart, rows 4 apart, 17 tall); no heading; 50% at rest, 80% hover, 100% active (also on hover); Aura (no back link) keeps its `--soon` tabs at 50% with no hover; no effects. Every page's `NAV_ITEMS` and click / scroll-spy wiring are untouched.

### Streets case study (`pages/StreetsCaseStudy.tsx`, Figma Main `2174:8136`)
- Built on the shared case-study shell (same sidebar tabs, scroll-spy and base classes as Findy), page accent green `#14651b`. Sections in order: header (hero video 779×450, chips, intro, role/timeline/team/tools), Background (role card), Solution (three feature rows: a 552 figure beside a 332 caption), Adapting my approach (Portfolios Workspace + the design-to-code loop), Design process (three numbered steps with terminal code blocks, the sidebar rules card and the Figma-to-code pair), Storybook (placeholder), Demo, Reflection (stats), Up Next.
- Terminal code is data (`[colour, text]` runs: white, blue for names/tokens, grey for comments) rendered by `Terminal` in JetBrains Mono 14 (400 and 500 are loaded). The sidebar-menu mockup is a 2x Figma export; the search-bar "in Figma" pane is a looping video (the typing segment cut from the start of the hero clip, bar scaled to the mockup's 434px).
- The Demo is `components/StreetsDemo.tsx` (+ `.css`): an interactive recreation of the enterprise search screen on a fixed 1616×1160 canvas scaled to the figure width (ResizeObserver + `transform: scale`), shown as if a search was already entered. Local state only, no computation: File Search filters projects/personas, New Project adds an "Untitled Project", Drive/Walk swaps, distance chips fill the Enter Distance bar, only the first persona card opens the right panel (close, widen, Add to Project, scrolling), plus sidebar collapse, panel toggle, tabs and More. Search is a static bar. Icons are inline SVG; the map is `streets-demo-map.jpg`.
- Linked from the landing card and every other case study's Up Next (cursor `case-study`).
- **Up Next** is one shared component, `components/UpNext.tsx` (`<UpNext current="streets" />`). The landing's cards live in `lib/works.ts` (`WORKS`, `LANDING_COLUMNS`), which both `Home.tsx` and Up Next read, so they never drift: Up Next shows the two works after the current one in the landing's reading order (across each row, left then right, wrapping to the start), each exactly as on the landing: its single looping clip (or a still) covering a 373×217 box (`.rl-upnext-artwork > video`), the landing's title and subtext, and its link and cursor (`case-study`, `devpost`, or `coming-soon` with no link). Lift + tilt hover from `.rl-upnext-card`. To reorder or add works, edit `lib/works.ts` only.

### Design 4 Access case study (`pages/D4A.tsx` + `D4A.css`, Figma "D4A Case Study" `2448:4`, route `/work/design-4-access`)
- AccessComputing (UW) for Design4Access @ UCI, on the shared case-study shell; page accent `#4b2e83` (AccessComputing purple). Sections in page order: header, Background (role card), Problem (three gap cards: purple pill, 72px stat, copy), Research (survey figure, "In their own words" quote card, the annotated current site, the IA tree, three principle cards), Design System (four contrast swatches, two rule cards), Solution (TogetherUW campaign modules, homepage evolution, final homepage modules), Reflection (stats), Up Next. The Figma tabs list Solution before Design System; the nav follows page order so the scroll-spy works.
- Hero (779×450 on `#502c88`): the landing card's real (classic) clip, the UW | AccessComputing lockup animating in, as `d4a-cs-hero` (WebM + MP4 + first-frame poster, 1558×900 = 2x the box, cover-cropped from the 2052×1268 `assets/archive/accesscomputing-portfolio.mp4`, tagged BT.709, 3.2s, ~45 KB; PSNR 51/54 dB, audit 2.00x PASS). The static lockup it replaced (`d4a-cs-uw-w.png`, `d4a-accesscomputing-logo.svg`) is in `assets/archive/`.
- Built as live elements: every card, swatch, stat, the IA tree (connectors are CSS pseudo-elements) and the annotated site (callouts and leaders on Figma's 850×430 stage via `--u`; below a 600px container it becomes the screenshot plus a callout list). Browser windows and their "CS/Browser Chrome" bar (`2482:1213`) are CSS; only the website renders inside them are images (`d4a-cs-*.jpg`, 2x Figma exports, 4x for the 199-wide evolution shots), since they are real pages with photos and 5–8px type.
- Org row: two logos before "Design4Access @ UCI", from Figma Logos & Icons (`UrKAdPStZwvnv9ZQMoWByi` `9:58`, `13:141`): the D4A mark (`org-d4a.svg`, vector) and the NSF seal (`org-nsf.png`, a transparent 48px render of its blended vector, 2x its 24px box), both at the shared 24px org-logo height, split by `.d4a-org-divider` (1×16, `--color-divider`, 8 each side).
- Icons are new `cs-icon-*.svg` Material Symbols glyphs in purple (campaign, account-tree, web, accessibility-new, format-quote at 24×29; volunteer-activism, monitoring, diversity-3, format-size, record-voice-over at 32×38). Quotes use Open Sans 400 italic (added to `index.html`).

### Findy case study media
- Every animation on the Findy page is a `LoopVideo` (WebM + MP4 + poster), like the landing work cards: the four phone clips (564×1120, `#f2f3f7` panel colour baked behind the transparent bezel corners, BT.709-tagged so it matches the CSS panel), and the research-setup and focus-group clips (Figma crops baked in). Spotlight & dimming is trimmed to start 5.5s into the screen recording so the status-bar glitch never plays. The focus-group source is only 640 wide in Figma, so it tops out at 1.2x.
- Encode with the skill's `encode_video.sh` settings plus `scale=out_color_matrix=bt709:out_range=tv` and bt709 colour tags (untagged tall video is decoded as BT.709 by Chrome, which lifts a baked background by a few levels).

### arminLM on About and Art (`components/AskAmLM.tsx`, `lib/amlm.ts`)
- Visual from Figma `2207:17`: selecting a photo draws a dashed orange outline (#fe8a09, 2px, 8/8), an orange 20×20 AI tag sits 47px beside it and opens a 165×32 white popup (pixel-font "ask amLM" input, orange send button; widens to 240 to show the reply). The tag flips to the photo's left when the viewport has no room on the right.
- Logic is the old landing implementation: `POST { graphicId, question }` to the Cloudflare Worker in `worker/` (`VITE_ARMINLM_ENDPOINT`; the key stays server-side). `<AmLMProvider>` wraps each page's photos; a `Photo` with an `id` is selectable (`PhotoCard`), one at a time. Clicking elsewhere or Escape deselects; each photo starts a fresh conversation.
- Every selectable photo's `id` needs an entry in `worker/src/graphicContext.ts` (the model's only source of truth; entries marked FILL IN need Armin's real stories). Classes are prefixed `ask-lm-` because the archived collage CSS (imported by `/alt`) still defines `amlm-*`.

### Image library (`src/assets/images`) and archive (`src/assets/archive`)
- `images/` holds only graphics the front end currently imports (JS/TS or CSS `url()`). Retired graphics that were used since 2026-09-01 live in `archive/` (flat, not imported anywhere; Vite never bundles them); anything last used before September, and byte-identical duplicates, was deleted (recoverable from git history).
- To retire a graphic, move it to `archive/`; to bring one back, move it into `images/` and import it. No two files in `images/` should have identical content: reuse one import instead of keeping copies.

### Top navbar (`components/TopNavbar.tsx`) — used on the landing and every case study
- Figma "Top Navbar" component `2042:155940`: fixed at x=24 / y=24, 1586×56 (right edge at 1610), padding 12px 0 — no side padding, so it starts at x=24 in line with the side navbar's text. Radius 12.
- No fill, stroke or shadow; a 6.25px background blur (`backdrop-filter`), as on the Figma component.
- Just "armin mohammadi", left-aligned (`--font-body`, Open Sans 24px; 22px under 900px; links home via the page transition). The Poké Ball icon was removed from the Figma component (instance `2045:167854`); the favicon is the seal image alone, without its chip (Figma `2528:79495`): `public/favicon-32.png` / `favicon-64.png` and a 180px `apple-touch-icon.png`, all from Figma's 4x (144px) export. The old `favicon-runner.gif` and `favicon-pokeball.svg` are unused.
- Scroll behaviour from `lib/useScrollReveal.ts`: shown near the top, hides on scroll-down, reveals on scroll-up.
- The landing entrance slides it down from `y: -80` (0.55s). `CsTopbar` is the legacy bar — kept, but only `/alt` uses it.

### Side navbar (`components/Navbar.tsx`)
- Figma "Side Navbar" component `2042:156000`: fixed at x=0 / y=250, vertical stack of Open Sans Regular 20px links (home, about me, art as of late, playground), padding 12px 24px (text at x=24), gap 12, no fill/stroke/shadow, backdrop blur 9.15px (Figma 18.3). Under 900px it becomes one row; under 520px the row drops to 16px / 12px gaps so it fits a 390px phone.
- Every item is 50% opacity except the current page's, which is black. Live items (home, about me, art as of late) stay clickable and nudge right 4px on hover. Items without a page yet ("playground") are inert, with no hover and no custom-cursor variant.

### Sidebar pages (`components/SidebarPage.tsx`) — Landing (`/`), About (`/about`), Art as of late (`/art`), Play (`/play`)
- Figma section `2042:156111`; Side Navbar component set `2227:58903`, one variant per page (Default = landing, Variant2 = about, Variant3 = art, Variant4 = play). `components/Sidebar.tsx` is a fixed 366px left column (auto layout: padding 72 40 72 40, gap 4): a text block that grows to fill the height (gap 12: title, bio, divider, nav), then at the bottom the sprite gif (286×130 clipping box, the 208×111 gif at (43, 19), keeps the `pixel-sprites` class; a second `.sidebar-divider` sits over it at (4, 115) as a ground line) and the copyright line "Armin Mohammadi • 2026" (Open Sans 12).
- Title (Figma "Frame 1820"): one Open Sans 48 text element per line, split on `\n` (`'armin\nmohammadi'`, `'about\nme'`, `'art\nas of late'`, `'play\n<3'`), lines 58 tall stacked with Figma's −20 gap (a −20 × `--sb-u` top margin on each later line, since CSS gap can't be negative), so a two-line title is 96 tall. The `<h1>` carries the joined title as its `aria-label`. **The header is the same size on every page**, so the divider, nav, gif and copyright never move between routes: title fixed at 96 (lines `nowrap`, `line-height: 1.2083` = 58/48, Figma's auto height), gap 12, bio fixed at 96 (always rendered; `line-height` 16 × `--sb-u`, Figma's auto height for Open Sans 12). Header type scales strictly with `--sb-u` (no px floors, unlike the nav), so the proportions hold at every window size (bio text is ~8.6px at the smallest scale). Each page's bio copy must fit 96 at 286 wide: the landing tagline + status rows (94), About's single paragraph fills it exactly, Art's is 64, Play's two paragraphs (3 + 2 lines, 12 apart) are 92; this is the Figma copy, so write new bios to the same budget (6 lines). Bio: Open Sans 12 `.sidebar-tagline` paragraphs; the landing adds `.sidebar-status` rows (2 apart: a 34-wide Open Sans 12 label at 40%, "now" / "prev", then an Open Sans 12 value, 8 apart). Play has no bio yet. Then `.sidebar-divider` (2px, 10% black, shadow 0/4/4 at 2%).
- `components/SidebarNav.tsx` (Figma "navbar" component `2373:4100`, gap 26): "Navbar/Default" — heading "nav" (Open Sans 12, black), rows "01 home", "02 about me", "03 play", "04 art as of late" (Open Sans 12, number + label 8 apart, rows 4 apart); then "Navbar/Subbar" — heading "nodes", rows "05 email", "06 linkedin", "07 resume", "08 X" (2 apart). Both lists: padding 0 4, no effects (no blur, no shadow). Colour: the current page (by route) at 100%, every other row (pages and nodes) at 50%, 80% on hover. Pages route through the page transition. Nodes come from `lib/contact.ts` (`CONTACT_LINKS`, shared with `SiteFooter`); resume opens `ResumeModal` (portalled to `<body>`, since the sidebar's backdrop-filter would otherwise contain the fixed overlay).
- **The sidebar scales**: every size in `Sidebar.css`/`SidebarNav.css` is a Figma pixel × `--sb-u` (`clamp(0.72px, min(100vw/1648, 100vh/1024), 1px)`, set on `:root`), so it is exactly the Figma size at 1648×1024 and up and shrinks in proportion on smaller windows; nav and copyright text have an 11px floor (identical on every page, so it never shifts the layout), header text has none, and the title rounds to whole pixels. `.sidebar-page` margin-left uses the same scale. Under 900px the sidebar is the top of the page at a fixed `--sb-u` of 0.85 (0.75 under 520). About's photo columns stack below 1000px.
- Body: Figma "Main" right of the sidebar (1282 wide, padding 72 top and bottom on the landing, 116 on About/Art/Play via `mainTop`): the page body, 1058 wide and centred (112 each side at 1648), 24px minimum gutter. No footer on these pages (`SiteFooter` is only used by the unused `PixelPage`); its links are the nodes.
- Landing filters (`.landing-filters` in `Home.css`, not in Figma): "all · brand · ui/ux · ux research" above the works, 32 above the cards, styled as the sidebar nav's interactive rows (Open Sans 16, 50% rest / 80% hover / 100% active, 0.2s opacity fade, `aria-pressed` buttons). Each work's `categories` (`'brand' | 'uiux' | 'research'`, any number) live in `lib/works.ts` (Rocket and Design 4 Access are both ui/ux and ux research); `landingColumns(category)` deals the matching works in reading order left, right, left…, so "all" is exactly `LANDING_COLUMNS`.
- Landing works (`2373:1130`): two 513 columns 32 apart, centred, 32 between cards; thumbnails 513×317 with a 0/4/4 shadow at 2% and no inner shadow; left column aligns left, right column aligns right. Order: Rocket Copilot, Streets Enterprise System, Streets Brand System, Aura | Findy, Design 4 Access, Memento (Figma works `2451:29375`). All seven cards are pixel/reveal pairs (`lib/workMedia.ts`, `components/PixelRevealMedia.tsx`): the real clip plays at rest and hovering pixelizes it into the pixel cut (rippling from the bottom-left; leaving depixelizes back from the top-right). Streets Brand System (`streets-brand-work` / `streets-brand-work-pixel`, Figma's 513×307 box): the halftone sky scrolling slowly and its soft pixel cut, 1100×614, 30fps, 60s, cut from 1800×1012 sources (`streets-clouds-*-slow-scroll.mp4`, in `assets/archive/`) cropped 8px a side to drop baked-in white corners, untagged BT.601 converted through RGB to tagged BT.709; the clip carries the ring mark (fades in and out around the loop). The case study hero (`/work/streets-brand`) plays the clean source uncropped at 1800×1012 (`streets-brand-hero`, MP4 at CRF 27 to stay under 5 MB) at Figma's 75% over white. Aura: `aura-work` / `aura-work-pixel` (WebM + MP4 + poster, 1088×634 = 2x the box after cover, since the 2682×1562 sources are wider than 513:317; 30fps, 5.6s; sources `aura-glow-loop.mp4` / `aura-pixel-signature.mp4` and the old static `aura-work.jpg` are in `assets/archive/`). Design 4 Access (`2391:5067`, UW + AccessComputing on `#502c88`): `d4a-work` / `d4a-work-pixel` (WebM + MP4 + poster, 1026×634, 30fps, 3.2s), encoded with the gif-quality settings from 2052px sources (the source clips are in `assets/archive/` and the Codex render dir); the pixel source was an untagged BT.601 render, so both are converted through RGB to tagged BT.709 to keep the purple identical across the reveal (a YUV→YUV `scale` skips the matrix change). Aura has no link, so it shows the `coming-soon` cursor until its case study ships; Design 4 Access links to its case study (`/work/design-4-access`). Pitch was dropped (`pitch-work.jpg` is in `assets/archive/`). Captions (Figma "Text" `2373:1135`): the project name in Open Sans Bold 16 over the description (Open Sans 16), 8 apart; no status, tools or year (dropped from the card in the Landing frame). Findy (`2373:1133`): `#fafdff` card with the 311×616 phone frame at (101, −367); its clips have that fill baked in.
- Play (`pages/Play.tsx` + `Play.css`): `components/PixelDSLite.tsx` (a clamshell Nintendo DS Lite drawn from one embedded pixel-art PNG, 3D lid via `motion/react`; its two displays are `<DSScreen screen="top" | "bottom">` (`components/DSScreen.tsx`/`.css`), one inside each face so it folds with its half, positioned on the shell art's 268×200 glass in shell pixels (`--pixel`; x 154, y 42 on the lid, y 306 − 272 = 34 on the base), clipped, black, and a size container whose `--ds-u` is 1px of a 321×241 Figma screen frame, so screen content is drawn in Figma pixels × `--ds-u`. Content comes in through `PixelDSLite`'s `topScreen` / `bottomScreen` props, defaulting to the Figma "DS Gameplay" (`2395:5107`) placeholders in `components/DSScreenPlaceholders.tsx` (`DSComingSoonScreen` on top, "games coming soon" with a CSS "..." that types itself out; `DSStayTunedScreen` on the bottom); future gameplay or demos are just other children. The whole scene is `aria-hidden` and `pointer-events: none` behind the open/close button, so interactive screen content will need that layering changed; auto-opens once 450ms after mount unless reduced motion, click toggles; sizes itself at 576:552, full width up to 54rem: 2x the component's own 27rem cap, overridden in Play.css) in `.play-stage`: Main has no padding on Play (`mainTop={0}`) and the stage is exactly `100vh`, the console centred in it on both axes and capped at `min(54rem, 100vh × 576/552)` (and the body width), so it is a full 2x on windows ≥ ~828px tall, shrinks on shorter ones, and the page never scrolls; under 900px the stage is `height: auto` and the console fills the body width.
- About photos: three columns 285 | 408 | 329 (flex-grow by width), gap 18, photos 20 apart, last photo of each column stretches so they end together. Art row: 275 | 238 | 183 | 255, gap 36, top-aligned (the frame's second row `2227:426` is hidden in Figma).
- Page transition (`lib/pageTransition.ts`): `.sidebar-title`, `.sidebar-bio` and the body fade/rise in and out; the sidebar nav never fades, it stays put and only its highlighted row changes; the gif sits at the same spot on every page, so it simply stays.
- `PixelPage` (title row + top navbar + old side navbar) is no longer used by any page; kept for reference.

### Loading — nothing pops in (`lib/pageReady.ts`, `lib/pageAssets.ts`)
- Pages stay hidden until **every font the page uses and every `<img>` and `<video>` in it** is ready (`waitForPage`), with a 10s safety cap. A video counts as ready once its poster or first frame loads (iOS Low Power Mode never loads autoplay video). Never add `loading="lazy"` to images on these pages — the page waits for them, so lazy images would stall it.
- Pixel pages: the sprite gif shows alone for at least 0.38s, longer if loading takes longer, then content reveals. Case studies: `useRevealWhenReady()` holds the whole page (incl. top navbar) and fades it in.
- Google Fonts load from `index.html` (preconnect + stylesheet), not a CSS `@import`; `main.tsx` starts the core faces before React renders.
- Pixel pages register their images (`registerPageImages`) so the other pixel page is prefetched in idle time, and the destination starts loading during the exit animation.
- Keep assets at ≤ 2× their largest display size (case-study column 900px → 1800px wide max); opaque photos as JPEG. **Animations (gifs): always run the `gif-quality` skill** (`.claude/skills/gif-quality/`, auto-reminded by a hook in `.claude/settings.json`): 2x of the rendered box; opaque clips ship as video via `components/LoopVideo.tsx` (WebM + MP4 + first-frame poster, e.g. the landing's Streets/Memento/Rocket cards), anything needing transparency as animated WebP; ship only after its checks print `RESULT: PASS`.

### Custom cursor (`components/CustomCursor.tsx`)
- At rest it is the #4F7CDE 26×26 wavy badge, Figma "Cursor" `2526:79480` (`cursor-badge.svg`), centred on the pointer. Clicking anything with no click effect spins it a full turn on a damped spring (stiffness 300, damping 25: peaks ~369° at ~0.26s, winds back to 360, ~0.66s total, squashing to 0.9 in proportion to its speed), played as Web Animations keyframes on the badge; a click mid-spin carries its angle and velocity on to the next full turn. "Has a click effect" means the target is inside `INTERACTIVE` (links, buttons, form controls, ARIA widget roles, contenteditable, `[data-cursor]`): React `onClick` leaves no DOM trace, so give any new clickable non-button element a role or `data-cursor`. No spin with reduced motion, with text selected, or while a card pill is open.
- Over work cards the badge shrinks away and the original rectangle pill (Figma "Cursor" set `2042:155868` geometry: 20×20, radius 4, opening to 24 tall) takes its place on its own, in #4F7CDE: icon + Open Sans 600 13px label (`case-study` "view case study", `devpost`, `coming-soon`). Its open width is the label's measured width (`--cursor-pill-w`), not a fixed number.
- Variants are set with `data-cursor` on work/project cards (landing works, case-study "Up Next" cards).
- Only on devices with a real mouse (`(hover: hover) and (pointer: fine)`, in both the CSS and the JS). It stays hidden until the first mousemove, and the native cursor is hidden only from then on (`html.has-custom-cursor`); touch devices keep their native cursor and never render the custom one.

### Link previews and titles
- `index.html` carries the description, Open Graph and Twitter tags (shared by every route, since crawlers don't run JS). `og:image` is `public/og-image.png` (1200x630; rendered from the live landing: sidebar title, bio and sprites beside the four pixel work cards, with the nav and captions hidden). Re-render it when the landing changes.
- Tab titles are set per route in `App.tsx` (`RouteTitle`): "About | Armin Mohammadi" etc.

## Figma → Code Workflow

1. **Inspect** the Figma frame with `get_design_context` or `get_screenshot` to extract exact values (position, size, color, font, border-radius, opacity).
2. **Match pixels** — copy coordinates/sizes directly; don't approximate.
3. **Assets** — export images from Figma and place under `src/assets/images/`. Import them in the component and use `<img src={imported}>`.
4. **CSS file** — add styles to the co-located `.css` file. Do not create new CSS files unless creating a new page or top-level component.
5. **Fonts** — use the `--font-heading` / `--font-body` tokens from `index.css`; they already carry the fallback stack.
6. **No new dependencies** unless the feature genuinely requires one.

## Running Locally

```bash
npm run dev      # dev server at http://localhost:5173
npm run build    # type-check + Vite production build
npm run lint     # ESLint
```

## Key Things to Avoid

- Do not introduce CSS-in-JS, Tailwind, or styling libraries — keep plain CSS.
- Do not add comments explaining what the code does; only add comments for non-obvious layout hacks or Figma-specific workarounds.
- Do not create intermediate planning/analysis files — work from conversation context.
- Do not deviate from Figma pixel values unless there is a clear technical reason (and note it inline).
