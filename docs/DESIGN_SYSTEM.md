# Design system — Dry Sky

## The feeling

A calm field instrument. Something a hydrologist would trust and a camper could read in three seconds. Closer to a well-printed map than to a weather app.

Reference points from Sai's list: Apple Weather (one big number first), Flighty (dense facts made calm), Linear (restraint), Gentler Streak (kind wording).

## Three directions we considered

| Direction | Look | Verdict |
|---|---|---|
| **A. Survey** | Warm paper background, dark ink text, one water blue, one amber. Like a topographic map | **Recommended** |
| B. Night watch | Near-black with glowing blue | Rejected. Looks like every radar app, and dark maps are hard to read outdoors in daylight |
| C. Signal | White with green, orange and red | Rejected. Green implies "safe", which the app must never say |

## The one rule of colour

**Blue means upstream. Amber means you.** Nothing else gets a colour. There is no green and no red anywhere in the app.

## Colour tokens

Contrast ratios were calculated on 12 Dec 2026. Text needs at least 4.5 to 1 (WCAG AA). All pairs below pass.

### Light mode

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `paper` | `#F5F2EA` | App background | — |
| `surface` | `#FFFFFF` | Sheets and cards | — |
| `ink` | `#16222B` | Main text | 14.5 on paper |
| `muted` | `#56636D` | Secondary text | 5.5 on paper, 6.2 on surface |
| `line` | `#DCD6C8` | Hairlines, dividers | decorative |
| `water` | `#1F5F99` | Upstream numbers, outline, primary button | 6.0 on paper, 6.7 on surface |
| `you` | `#A85A00` | The pin and pin numbers | 4.6 on paper, 5.1 on surface |

### Dark mode

| Token | Hex | Use | Contrast |
|---|---|---|---|
| `paper` | `#0D1418` | App background | — |
| `surface` | `#162027` | Sheets and cards | — |
| `ink` | `#E8EEF2` | Main text | 15.9 on paper |
| `muted` | `#9BA8B1` | Secondary text | 7.6 on paper, 6.8 on surface |
| `line` | `#27343D` | Hairlines | decorative |
| `water` | `#6DB3EA` | Upstream | 8.2 on paper, 7.3 on surface |
| `you` | `#F2A65A` | The pin | 9.2 on paper, 8.2 on surface |

### Rain ramp (map dots and bars, light to heavy)

`#DCE9F3`, `#A9CBE4`, `#6FA6D0`, `#3A7DB5`, `#1F5F99`, `#0E3A66`

One hue, six steps. Because it is one hue from light to dark, it still reads correctly for colour-blind users and in greyscale. The steps map to rain totals with a legend that always shows the numbers.

No gradients on any surface. No glass blur. No shadows except one soft shadow under the bottom sheet.

## Typography

System fonts only: San Francisco on iPhone, Roboto on Android. No font files to download, so the app loads faster and feels native.

`font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;` with tabular numbers switched on so digits line up.

| Style | Size / line height | Weight | Use |
|---|---|---|---|
| Display | 40 / 44 px | 600 | The three key numbers |
| Title | 22 / 28 | 600 | Screen and sheet titles |
| Body | 17 / 24 | 400 | Sentences |
| Label | 15 / 20 | 500 | Buttons, captions on numbers |
| Caption | 13 / 18 | 400 | Sources, timestamps, limits |

Never smaller than 13 px. Text scales with the phone's text-size setting. No all-capitals headings.

## Spacing and shape

- Spacing steps: 4, 8, 12, 16, 24, 32, 48 px. Screen side margin 16 px. Gap between groups 24 px.
- Corner radius: 12 px for cards and buttons, 20 px for the top of the bottom sheet, fully round for pills and the pin.
- Touch targets: at least 44 by 44 px (Apple's guideline).
- Hairlines: 1 px in `line`.

## Components

| Component | Spec |
|---|---|
| **Bottom sheet** | Three heights: peek (about 150 px, shows the sentence and three numbers), half, full. A 36 by 4 px grab handle. Drag or tap to change height |
| **Stat trio** | Three columns: "At your pin" in amber, "Basin average" in blue, "Wettest upstream" in blue with distance below. Display-size number, Label caption, unit in Caption |
| **Rain bars** | Hourly bars, last 6 hours and next 24. Blue bars for the basin, a thin amber line for the pin. A vertical "now" line. Drawn as plain SVG. Tap a bar for exact values |
| **Primary button** | 48 px tall, `water` fill, white label (6.7 to 1), radius 12 |
| **Quiet button** | 48 px tall, no fill, `water` label, 1 px `line` border |
| **Icon button** | 44 px round, `surface` fill, for locate, search and menu on the map |
| **Limits banner** | `surface` card with a 3 px `you` bar on the left and one sentence. Used for "not a safety statement" and coarse-data notices |
| **Replay scrubber** | A slider across the event's hours, with marked moments (alert sent, water arrived) |
| **Source chip** | Caption text: model name, grid size, how old the data is |

## Map

- Base map: OpenFreeMap's light, low-colour style, so our blue and amber are the only strong colours.
- Watershed: 2 px `water` outline, 8% `water` fill.
- Rivers upstream: 1 px `water` at 50%.
- Sample dots: rain ramp colours, sized 6 to 14 px by total.
- Wettest spot: a ring in `water` with its value.
- Pin: solid `you` circle with a white ring.
- Dark-mode base map: a suitable free dark style is not yet confirmed. Until it is, the map stays light in both modes.

## Icons

Outline icons, 1.75 px stroke, 24 px box, from one open-source set (Lucide, ISC licence, to be confirmed at install). At most eight: locate, search, layers, bookmark, play, info, close, share. No emoji. No decorative illustration.

## Motion

- 200 ms ease-out for sheets and fades.
- The watershed outline draws itself once, over 600 ms. This is the single signature moment.
- Numbers count up once, in under 400 ms.
- Nothing loops. Nothing bounces.
- If the phone has "reduce motion" on, everything appears instantly.

## States

| State | What the user sees |
|---|---|
| Loading outline | The pin pulses once; sheet says "Finding the land that drains here…" |
| Loading rain | Outline is drawn; number slots show soft grey blocks |
| Empty (first open) | Map, one sentence ("Drop a pin where you are, or will be"), and a "See what happened in Valencia" button |
| Pin in the sea or unsupported area | "No watershed here. Try a point on land." |
| Tiny watershed | "This point drains a very small area. The outline may be wrong. Try moving the pin onto the stream." |
| Service down | "The watershed service is not answering. Replays still work." with a retry button |
| Coarse data | Banner: "Rain data here is on a 25 km grid. Upstream detail may be invisible." |
| Offline | Last result with its age, and replays |

Errors are plain sentences that say what happened and what to do. No error codes.

## Voice

- Short, calm, factual. "About 250 mm fell X km upstream of you." (X is measured, never guessed)
- Never "safe". Never "danger". Never an exclamation mark.
- Always units, always a time window, always how old the data is.
- When unsure, say so in the same size type as the claim.

## Accessibility

- All text pairs meet 4.5 to 1 (table above).
- Colour is never the only signal: the pin and basin numbers are labelled in words.
- Every control has a screen-reader label; the result is announced as one sentence.
- Works at 200% text size without clipping.
- Respects reduced-motion and dark-mode settings.

## Brand

- **Name:** Dry Sky.
- **Mark:** a solid dot (you) at the base of a branching line (a river and its tributaries). It is the product's idea drawn in two shapes.
- **Wordmark:** "Dry Sky" in the system font, weight 600, slightly tight spacing.
- **App icon:** the mark in `water` on `paper`. No gradient.


## Added Sat 12 Dec, evening (D16, D17)

- **Step label.** A pill with three small bars and a name. Step 1: neutral outline, one grey bar. Step 2: amber outline, two amber bars. Step 3: solid amber with the text in `--on-you` (white on light, near-black on dark; white on `#A85A00` is 5.2 to 1). Amber is the "you" colour: the label is about what you should do. There is still no red and no green.
- **Band.** When a watched place moves up a step, a card with an amber left edge appears under the top bar. One tap opens the place; "Dismiss" closes it.
- **Intro.** One scrolling page: headline, a line drawing in the token colours (rain on hills, a river, "you" under a sun), three numbered steps, three full-width buttons.
- **Appearance.** `Match device` (default), `Light`, `Dark`, in the menu. Chosen themes set `data-theme` on the page and reuse the same token values.
