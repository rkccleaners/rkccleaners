# RKC Cleaners design system

This guide records the current desktop hero, navigation, navigation hover preview, and homepage footer. It documents the approved direction without redesigning other pages. Mobile design is deferred.

[Open the visual reference locally](http://127.0.0.1:4196/rkccleaners/docs/design-system.html), or open `docs/design-system.html` through the Vite server. The reference reuses production styles. The homepage remains the reference for complete video, linen, and navigation interactions.

## Character and hierarchy

Use calm white space, blue typography, serif display headings, and warm linen. Red identifies the logo. Video shows the people and work behind the business. Keep everyday sections simple; reserve linen, curved glass dividers, and immersive media for prominent standout sections.

Use sentence case. Avoid decorative uppercase section labels and unnecessary punctuation at the ends of headings. Display headings use Lora; navigation, body copy, labels, and buttons use Plus Jakarta Sans. The logo is finalized: CLEANERS arcs above RKC. Use the existing SVG consistently rather than rebuilding it with text.

## Foundations

The source of truth for shared brand values is `src/brand.css`.

| Role            | Current value             | Use                                                                       |
| --------------- | ------------------------- | ------------------------------------------------------------------------- |
| Accent / navy   | `#154679`                 | Headings, links, primary buttons, focus                                   |
| Logo            | `#d10026`                 | RKC wordmark                                                              |
| Page            | `#fff`                    | Main canvas and white fills                                               |
| Supporting text | `#416790`                 | Descriptions and body copy                                                |
| Surface         | Blue mixed with 92% white | Quiet raised surfaces                                                     |
| Line            | Blue mixed with 80% white | Subtle dividers                                                           |
| Linen base      | `#f9edd7`                 | Warm fabric foundation                                                    |
| Service panel   | `#f9edd7`                 | Existing warm secondary surface                                           |
| Button radius   | `999px`                   | Pill actions                                                              |
| Panel radius    | `1rem`                    | General panels; the homepage contact form intentionally has sharp corners |

Use role variables and their Tailwind classes instead of repeating hex values. The prism colors and red media backing are existing supporting treatments, not required ingredients in the four documented components.

### Typography

Use three sizes, excluding the finalized SVG logo and third-party embedded controls.

| Role    | Token            | Size | Use                                                                                                            |
| ------- | ---------------- | ---- | -------------------------------------------------------------------------------------------------------------- |
| Display | `--type-display` | 58px | H1, hero and hover-preview titles; homepage What we do, What sets us apart, What customers say, and Contact us |
| Heading | `--type-heading` | 29px | H2, H3, statistic values                                                                                       |
| Body    | `--type-body`    | 16px | Copy, controls, navigation, quotes, captions, awards and copyright                                             |

Display text is gray (`--color-muted`), with the hero word “Quality” in cyan blue (`--color-highlight`, `#229dce`). Heading-size text uses blue. Display text uses italic Lora at 400 weight, including the hero word “Quality”. Heading-size text uses upright Plus Jakarta Sans. Display-size section titles retain Lora. Lora is the serif family; Plus Jakarta Sans is the sans serif family. Letter spacing is zero for both. Body line height is 1.6; heading line height is 1.06. Use regular (400) for display text and copy, semibold (600) for heading-size text, controls, labels and emphasis. Keep semantic heading levels even where sizes match.

The hero description uses the shared 16px Plus Jakarta Sans body style, weight 400 and line height 1.6.

The current hero awards use 133% scale, a 170px downward offset, no horizontal offset, and 35px gaps. These are composition settings, not general typography sizes. Award labels are an explicit exception to the three-size scale: 12px with 1.2 line height. Resize the award containers and wreaths without scaling the text.

### Layout

Desktop page inset is `5.75%` above 760px. Align major copy and navigation to this shared margin. The footer's right column is centered within its own narrower area, clear of the curved media boundary.

Standard section padding is fluid, `clamp(4rem, 8vw, 7rem)`. Use existing component spacing for these compositions; the hero's offsets and footer curve coordinates are composition-specific, not universal spacing tokens. Use readable line lengths and avoid changing footer height without checking video framing: `object-fit: cover` changes the crop when its container changes.

## Components

### Hero

A red logo, large blue Lora title, supporting copy, and wreath awards with body-font labels occupy the left side. Looping, muted video fills the right. Stationary linen responds locally to the cursor; it does not travel on a clothesline. The asymmetric curved glass separator and white fade soften the join. The hero appears immediately with no loading screen and scrolls with the document.

Use the title as the primary visual anchor. Do not add another eyebrow or hero CTA without a deliberate design decision. Reuse the wreath artwork; do not substitute unrelated icons.

### Navigation

At the top of the page, navigation sits over the hero with white text and a dark-to-transparent gradient over the media side. On scroll, a white glass background appears and links become blue. The logo remains red on the homepage. The sticky header hides at the footer according to the existing intersection logic.

Use a semibold weight, sentence case, generous spacing, and a separate solid blue Contact us CTA. Ordinary links animate an underline from left to right in 350ms. Contact us has no underline.

### Navigation hover preview

On wide screens with hover, a menu option reveals a full-screen linen backdrop with a 240ms opacity fade. The large media preview sits above a Lora section title at the lower left; the red logo sits at the lower right. A white gradient protects navigation readability. Other options become gray while the hovered option remains emphasized. The underline follows the active option; there is no background pill.

Current media mapping:

| Option                        | Clip / still in `public/media/site-videos/` |
| ----------------------------- | ------------------------------------------- |
| Services / Commercial laundry | `linens.mp4` / `linens.jpg`                 |
| Guest valet                   | `dry-clean.mp4` / `dry-clean.jpg`           |
| About us                      | `team.mp4` / `team.jpg`                     |
| Testimonials                  | `wash.mp4` / `wash.jpg`                     |
| Contact us                    | `main-loop.mp4` / `main-loop.jpg`           |

These are current preview selections, not a content rule requiring each destination to use the same video. Preserve Escape dismissal, the Services disclosure, and destination links.

### Buttons

Base `.button`: solid blue, white text, centered label, 600 weight, minimum height 2.875rem, padding 0.65rem 1.4rem. On hover or keyboard focus, a white fill expands from the center using a circular clip in 320ms; text becomes blue in 260ms. Preserve a blue outline so the white state stays visible against light backgrounds.

`.chrome-contact` adds the optional diagonal arrow. The arrow is hidden at rest and appears on hover/focus while the label moves to accommodate it. The label must remain centered before hover. Use the existing markup from `src/partials/header.html` or `footer.html`.

### Homepage footer

Linen continues from Contact us through the footer and responds to cursor movement. A broad arch encloses the video on the left, then rounds down the right edge. A frosted band follows the same outline, widening at the top left and bottom right; its top fades into the opaque background. Keep the outer curve and glass-band inner curve coordinated.

The right column contains, in order, the red logo, commercial laundry description, vertical navigation, Contact us, and a copyright row with a short horizontal line. Center all of these within that column. There is no Back to top link.

The footer video is an encoded forward-and-reverse loop, played at 0.75× speed. It is muted, inline, and has no controls. Its current desktop visible width is 74.5%, with the whole media/divider assembly shifted left by 3%. The blur is 3px, with a smaller sharp focal area at 21% across and 46% down the full video layer. Glass blur is 2.5px. These are layout-specific calibration values, not defaults for every video.

The final desktop footer uses custom curve paths in `src/style.css`. Earlier wave variables and historical video transform values are not the current desktop shape. Copy the current component when reusing it rather than reconstructing it from old adjustment settings.

## Divider restraint

Use horizontal lines for functional grouping: FAQ entries, rows of statistics, and the copyright boundary. Separate ordinary sections, service entries, and testimonials with whitespace and typography instead. Do not automatically add a rule below every heading or above every section. Component outlines such as fields and focus rings remain functional.

## Curve vocabulary

Use three levels of curvature, with straight text columns and generous margins.

| Style       | Role                     | Current implementation                                                     |
| ----------- | ------------------------ | -------------------------------------------------------------------------- |
| Sweep       | Quiet section transition | Shallow asymmetric warm-white sweep into What sets us apart; no glass      |
| Soft corner | Repeated media detail    | One curved top-right corner on service videos using `--radius-media-curve` |
| Arch        | Signature composition    | Hero and footer custom paths with glass                                    |

Use `--color-quiet-warm` for the subtle section surface. Keep media corners consistent across repeated services. Avoid putting glass on ordinary cards or every section boundary. Curves are static decoration and should never reduce text clearance or usable controls. Desktop only for now.

## Glass and linen recipes

Shared glass sheen: 165° gradient, white at 42%, 12% at 47%, and 27% at the end. Shared filter: `saturate(1.3) brightness(1.06)`. Combine translucent fill, modest backdrop blur, and actual media behind the glass. An opaque white stripe does not reproduce the effect.

The linen recipe combines `--linen-texture`, `--color-linen-base`, a white veil, and a canvas mesh from `exploration/v2/src/linen-scene.js`. The visible linen layer uses 0.72 opacity. Match the full layer recipe when extending a section; using only the base beige will look darker. Fade linen into ordinary white sections and preserve its cursor response in the footer.

## Motion and accessibility

Keep motion subtle and tied to a clear interaction. Header transitions use roughly 220ms; button fill 320ms; underlines 350ms; preview fade 240ms. Preserve the existing reduced-motion paths and readable static backgrounds. Desktop footer media and its elaborate curve treatment currently require motion to be allowed.

Use semantic links for navigation and buttons for actions. Keep the 3px focus outline with 4px offset. Hover-only decorative previews must not be needed to understand or navigate the site. Videos need still fallbacks where applicable; do not expose decorative controls or autoplay audio.

## Implementation map

| File                                      | Responsibility                                                   |
| ----------------------------------------- | ---------------------------------------------------------------- |
| `src/brand.css`                           | Shared colors, fonts, radii, linen and glass recipes             |
| `src/style.css`                           | Hero, typography, contact linen, video and footer curve geometry |
| `src/header-footer.css`                   | Header states, preview layout, buttons, footer column layout     |
| `src/main.js`                             | Hover media, header state, linen setup and buffered video loops  |
| `src/partials/header.html`, `footer.html` | Shared semantic markup                                           |
| `public/wordmark.svg`                     | Consistent RKC logo                                              |

## Decisions still open

- Mobile behavior and visual specifications are intentionally outside this guide.
- Sweep and soft-corner styles are reusable; hero and footer arch geometry remains specific to each composition.
- Focus, contrast, video crop, and glass rendering should be checked in supported desktop browsers before treating these as fully validated reusable components. Build success alone is not visual or accessibility approval.
- This records the current direction. It does not standardize or redesign services, testimonials, contact forms, or interior-page layouts.

Run `npm run format:check` and `npm run build` after changes. Follow [testing and PR guidance](testing-and-prs.md) when preparing review.

## Interior-page curve applications

Services uses a Sweep behind its trust section and an Arch around the prominent contact invitation. About us uses Soft corners on its team and washing videos and a Sweep into expert cleaning. Testimonials uses a quiet Sweep behind the reviews. Interior footers use a Soft corner; Contact and Thank you retain simple content layouts. These applications are desktop-only. Avoid adding another Arch inside a section that already has a strong media silhouette.

Hero layout calibration: title offset (0px, 48px), description offset (0px, 56px), award offset (0px, 170px).

Highlight accent: `--color-highlight: #229dce` is used for the hero word “Quality”. Keep the existing blue for navigation and primary actions.

## Selected palette

The selected colors are independent role values, including roles that previously followed the accent automatically.

| Role                                                | Hex       |
| --------------------------------------------------- | --------- |
| Accent / navy                                       | `#154679` |
| Highlight (hero Quality)                            | `#229dce` |
| Logo                                                | `#d10026` |
| Page                                                | `#ffffff` |
| Ink                                                 | `#003e80` |
| Muted                                               | `#416790` |
| Surface                                             | `#7893d9` |
| Line                                                | `#d7dde8` |
| Focus                                               | `#36558c` |
| Prism blue                                          | `#c9d1e0` |
| Prism yellow                                        | `#ffe79b` |
| Service panel, quiet warm, linen base, folded linen | `#f9edd7` |

Current warm surfaces: service panel `#f9edd7`; quiet warm, linen base, and folded linen `#f8f6f0`.

The complete hero title “Quality without compromise” uses `--color-highlight` (`#229dce`).
