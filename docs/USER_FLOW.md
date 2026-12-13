# User flow and screens — Dry Sky

## Principle

One screen does almost everything: a map with a sheet that slides up from the bottom. Detail appears only when asked for. There are no tabs.

**Analogy.** A good paper map with a slide rule clipped to the bottom edge. The map is always there; you pull the ruler up when you want numbers.

## The journey

```
Open link
   │
   ▼
Map (empty) ──── "See what happened in Valencia" ───► Replay
   │                                                    │
   │ tap map / use my location / search                 │ slider through the day
   ▼                                                    ▼
Outline draws ─► Sheet peeks: sentence + three numbers  "Then" card: what you would have seen
   │
   │ pull up
   ▼
Half: hourly bars, travel band, save
   │
   │ pull up
   ▼
Full: where the data comes from, limits, "How this works"
```

First-time visitor in the demo: open, tap the Valencia button, understand in three seconds, then drop their own pin.

## Screens

Only five. The brief listed many more; the others are not needed (see the end).

### 1. Map (home)

**Goal:** get a pin down within five seconds.

```
┌──────────────────────────────┐
│ ◎ Dry Sky          🔍   ≡    │  search, menu (Saved, How this works, Settings)
│                              │
│                              │
│          (map)               │
│                              │
│                         ◉    │  use my location
│                              │
├──────────────────────────────┤
│ ───                          │
│ Drop a pin where you are,    │
│ or where you will be.        │
│                              │
│ [ See what happened in       │
│   Valencia, 29 Oct 2024  ▸ ] │
└──────────────────────────────┘
```

- **Actions:** tap map, search, locate, open replay, open menu.
- **Needs:** map tiles only.
- **Loading:** map tiles fade in; the sheet text is there at once.
- **Errors:** if tiles fail, a plain grey map with the message "Map images are not loading" and the replay button still works.
- **Permission:** location is requested only when the user taps the locate button. If refused: "No problem. Tap the map instead."

### 2. Result (the same map, sheet at peek height)

**Goal:** the answer in three seconds.

```
┌──────────────────────────────┐
│ ◎ Dry Sky          🔍   ≡    │
│        ╭───────╮             │
│     ╭──╯ · • ● ╰──╮          │  outline, rain dots, wettest spot ring
│     │  · • ● •    │          │
│     ╰──╮  ·   ╭───╯          │
│        ╰──◉───╯              │  ◉ = you
├──────────────────────────────┤
│ ───                          │
│ Most of the rain is falling  │
│ upstream of you, not on you. │
│                              │
│  20 mm     89 mm     251 mm  │
│  at your   basin     wettest │
│  pin       average   X km up │
│                              │
│ Last 6 h ▾     413 km² basin │
└──────────────────────────────┘
```

- **Hierarchy:** sentence, then the three numbers, then the window and basin size.
- **Actions:** switch window (last 6 h, last 24 h, next 24 h), pull the sheet up, move the pin, tap the wettest spot.
- **Needs:** watershed outline, rainfall for the sample points.
- **Loading:** outline first (1 to 2 seconds), then numbers.
- **Errors:** see the states table in `DESIGN_SYSTEM.md`.

### 3. Detail (sheet pulled up)

**Goal:** when, how long, and how much to trust it.

```
├──────────────────────────────┤
│ ───                          │
│ Most of the rain is falling  │
│ upstream of you, not on you. │
│  20 mm     89 mm     251 mm  │
│                              │
│ Rain by hour                 │
│  ▂▃▅▇█▇▅▃▂ │ ▂▃▃▂▁           │  blue bars = basin, amber line = pin
│  −6 h     now          +24 h │
│                              │
│ Travel time (rough)          │
│ Water from the wettest area  │
│ could take about 2 to 6 h.   │
│                              │
│ ▍This is not a safety        │
│  statement. Follow official  │
│  warnings.                   │
│                              │
│ [ Save this place ]  [Share] │
│                              │
│ Data: AROME 2.5 km · 40 min  │
│ old · How this works ▸       │
└──────────────────────────────┘
```

- **Actions:** tap a bar for exact values, save, share, open the method page.

### 4. Replay

**Goal:** show the idea working on a real day.

```
┌──────────────────────────────┐
│ ‹ Valencia · 29 Oct 2024     │
│                              │
│   (map: Rambla del Poyo      │
│    basin, pin at Paiporta)   │
│                              │
├──────────────────────────────┤
│ 17:00                        │
│ ├────────●──────┼────┼─────┤ │  marks: 18:55 water arrives, 20:11 alert
│                              │
│  20 mm     89 mm     251 mm  │
│  Paiporta  basin     wettest │
│                              │
│ Water reached Paiporta at    │
│ about 18:55. The phone alert │
│ came at 20:11.               │
│                              │
│ Measured upstream that day:  │
│ 771.8 mm at Turís (AEMET).   │
│ Model data shown: AROME.     │
│ Sources ▸   Try your own pin │
└──────────────────────────────┘
```

- **Actions:** drag the time slider, switch event (Valencia, Texas), open sources, go to the live map.
- **Needs:** nothing from the network. Data is bundled.
- **Honesty:** the screen always says the numbers are archived model data and shows the measured gauge figure beside them.

### 5. How this works (method, data, limits)

A single scrolling page in plain language:

1. What a watershed is, with a small drawing.
2. How the three numbers are made.
3. Where the data comes from, with links and licences.
4. What it cannot do.
5. Our test results, including the weather models that failed.
6. Who else works on this problem.
7. Privacy: only your pin's coordinates leave the phone, and only to the watershed and weather services.

### Menu items (not separate designs)

- **Saved places:** a simple list; tap to load, swipe to delete.
- **Settings:** units, appearance (system, light, dark), clear saved data.

## Screens from the brief that we left out, and why

| Screen | Why not |
|---|---|
| Splash | A web app opens in about a second; a splash only adds delay |
| Onboarding | Replaced by one sentence and the replay button |
| Permission screens | Asked in context, at the moment of the tap |
| Notifications | No alerts in version 1 |
| Account and sign-in | No accounts |
| Separate privacy and accessibility pages | A section of "How this works" |

## Wireframes versus mockups

The drawings above are wireframes: the skeleton, not the skin. The three rain figures in them come from our Valencia test; distances, travel times and data ages are placeholders. Proposal (`DECISIONS.md` D11): the first working screen, in real colours on Sai's phone, serves as the visual mockup for review before the rest is built.
