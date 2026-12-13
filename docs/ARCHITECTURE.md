# Architecture — Dry Sky

## The short version

Version 1 is a single web app that runs entirely in the phone's browser. It talks straight to three free public services. There is no server of our own, no database, no sign-in and no API key.

**Analogy.** The app is a waiter with no kitchen of its own. It takes your order (a pin), walks to three kitchens (map, watershed, weather), and brings back one plate. Fewer kitchens of our own means fewer things that can catch fire during the demo.

## Diagram

```mermaid
flowchart TD
    U[Person with a phone] -->|drops a pin| APP

    subgraph APP[Dry Sky web app, runs in the browser]
        UI[Screens: map, result sheet, replay, method]
        CORE[Core logic: sample points, basin average, wettest spot, travel band, wording rules]
        API[Service clients with caching and error handling]
        STORE[(Phone storage: watch list, cached results)]
        BAKED[(Bundled replay data: Valencia 2024, Texas 2025)]
        UI --> CORE --> API
        CORE --> STORE
        UI --> BAKED
    end

    API -->|pin coordinates| WS[Global Watersheds API, mghydro.com: outline, rivers, flow path]
    API -->|sample coordinates| OM[Open-Meteo: recent rain, forecast, archive, place search]
    UI -->|map tiles| MAP[OpenFreeMap tiles, drawn by MapLibre GL JS]
    API -.->|US only, later| NWS[US National Weather Service alerts]

    GH[GitHub public repo] -->|automatic build on every push| PAGES[GitHub Pages: the public link]
    PAGES --> U
```

Plain-text version of the same flow:

```
pin ──> watershed outline ──> grid of sample points inside it ──> rain at each point
                                                                      │
        three numbers  <── average, wettest spot, distance  <─────────┘
        + travel band  <── channel distance ÷ speed range
```

## What happens when you drop a pin

1. **Outline.** Ask the watershed service for the land that drains to the pin. It returns a shape and its area.
2. **Sample.** Lay a grid of points inside the shape, spaced to match the weather model's grid (denser is pointless).
3. **Rain.** Ask Open-Meteo, in one request, for hourly rain at the pin and at every sample point: past hours and next hours, from the finest model available there.
4. **Compute.** Basin average per hour, the wettest sample point, its distance from the pin, totals for the chosen window.
5. **Travel band.** Measure the channel distance from the wettest area to the pin and divide by a slow and a fast speed to give a range.
6. **Say it.** Pick a plain sentence using fixed wording rules. Show the three numbers. Show the data's resolution and age.
7. **Remember.** Cache the outline on the phone (outlines do not change) and the rain for a few minutes.

## Technology choices

Sai asked for each option to be evaluated. "Needed now" means needed for the hackathon prototype.

| Technology | What it does | Verdict | Why | Cost | Needed now |
|---|---|---|---|---|---|
| **TypeScript** | JavaScript with type checking. Like spell-check for code | **Use** | Catches mistakes before they run; standard for web and React Native, so the code carries over | Free | Yes |
| **React** | Builds the screen from small reusable pieces | **Use** | Most widely used; the same components move to React Native or Capacitor later | Free | Yes |
| **Vite** | Runs the app while developing and bundles it for release | **Use** | Fast, simple, little configuration | Free | Yes |
| **MapLibre GL JS** | Draws the interactive map | **Use** | Open source, no key, smooth on phones | Free | Yes |
| **OpenFreeMap** | Supplies the map imagery | **Use** | No key and no stated limit; donation-funded, so we keep a backup | Free | Yes |
| **Vitest and Playwright** | Automatic tests: logic, and a robot tapping through the app at phone size | **Use** | Sai's rule: test after meaningful changes | Free | Yes |
| **GitHub Pages** | Hosts the public link | **Use** | Repo must be public anyway; no extra account | Free | Yes |
| **Expo / React Native** | Native iOS and Android apps from one codebase | **Later** | Best route to the stores, but too slow for tonight and judges cannot open it from a link | Free; stores cost $99/yr Apple, $25 once Google | No |
| **Capacitor** | Wraps a web app as a store app | **Later, recommended route** | Reuses 100% of version 1 | Free | No |
| **Flutter** | Native apps in the Dart language | **No** | A second language and no web-first path | Free | No |
| **Swift** | iPhone-only native apps | **No** | Excludes Android, where most exposed people are | Free | No |
| **Supabase / Firebase** | Accounts, hosted database, push messages | **Later** | Needed only when we add alerts and sync across devices | Free tiers | No |
| **PostgreSQL (+ PostGIS)** | Database that understands maps | **Later** | For our own watershed service and usage logs | Free to self-host | No |
| **Python + FastAPI** | A small server | **Later** | To run our own copy of the open-source watershed code (MIT licence) and remove the dependence on one person's server | A few dollars a month | No |
| **Machine learning** | Predicting floods from data | **No** | We have no ground truth to train on, and an untested model would break the honesty rule. The physics-based numbers are explainable | — | No |
| **Chart library** | Draws graphs | **No** | One small bar chart; we draw it ourselves in about 60 lines | — | No |

Versions: install the latest stable release of each on build day and lock them in `package-lock.json`.

## What each piece talks to

- The app talks to mghydro.com, open-meteo.com and openfreemap.org over HTTPS. Nothing else.
- The only personal data leaving the phone is the pin's coordinates. No name, no account, no device ID, no analytics.
- The watch list lives in the phone's own storage and can be wiped in Settings.

## Do we need...

| Capability | Version 1 | Reason |
|---|---|---|
| Real-time data | Yes, on demand | Fetched when you open or refresh; not streamed |
| Historical analysis | Yes, for replays | Open-Meteo historical forecast and previous runs |
| Predictive algorithm | Simple, transparent | Channel distance ÷ speed range. No black box |
| Machine learning | No | See above |
| Geolocation | Yes, optional | Only when the user taps "Use my location" |
| Push notifications | No | Needs a server; first feature after the hackathon |
| Background processing | No | Same reason |
| Cloud storage / accounts | No | Nothing to sync yet |
| Local storage | Yes | Watch list and cache |
| Offline | Partly | Replays and last results work offline; new pins need a connection |
| Caching | Yes | Outlines kept indefinitely; rain for 10 minutes |
| Scheduled updates | No | Arrives with alerts |

## Scaling and limits

- Open-Meteo's free tier allows 10,000 calls a day per network address and is for non-commercial use. Because calls come from each user's own phone, the limit applies per user, not to the whole app. A commercial version needs a paid plan.
- The watershed service has no stated limits and one maintainer. At real scale we run our own copy.
- The terrain data behind the outlines (MERIT Hydro) is licensed for non-commercial use or under a share-alike licence. Fine for a hackathon; a commercial product must respect it.

## Project structure (to be created after approval)

```
Dry Sky/
├── CLAUDE.md, README.md, the planning documents
├── index.html
├── package.json
├── public/              app icon, web manifest
├── src/
│   ├── main.tsx         starts the app
│   ├── app/             top-level layout and navigation between screens
│   ├── screens/         MapScreen, ReplayScreen, MethodScreen, SavedScreen
│   ├── components/      BottomSheet, RainBars, StatTrio, Button, Banner
│   ├── map/             map setup and layers (outline, sample dots, pin)
│   ├── services/        watershed.ts, rainfall.ts, geocode.ts (one file per outside service)
│   ├── core/            pure logic: sampling.ts, basin.ts, travel.ts, wording.ts, units.ts
│   ├── data/replays/    bundled outlines and rainfall for the replay events, with sources
│   ├── storage/         watch list and cache
│   ├── design/          tokens.css (colours, type, spacing), global styles
│   ├── types/           shared TypeScript types
│   └── config.ts        service addresses and constants in one place
├── tests/
│   ├── unit/            tests for everything in core/
│   ├── fixtures/        recorded real responses from the services
│   └── e2e/             phone-size walk-through
├── .env.example         empty today; documents any future key
├── .gitignore           includes .env and node_modules
└── .github/workflows/   test and deploy on every push
```

The important boundary: `core/` contains only pure logic with no network and no screen code, so it can be tested on its own and reused in a native app.


## Added Sat 12 Dec, 5:40 PM PT (decisions D12 to D14)

Three more outside services, each behind its own file in `src/services/` and each optional: if one fails, the three numbers still show.

| File | Service | When it is called |
|---|---|---|
| `history.ts` | Open-Meteo Historical Forecast API, two years of daily rain at 6 sample points | Only when the person taps "Compare with the last two years". Kept on the device for a week |
| `alerts.ts` | US National Weather Service alerts | Once per pin, for the pin and two upstream points. Not called outside a rough box around the US |
| `gauges.ts` | NOAA National Water Prediction Service | Once per pin in the US: one list request for the box around the basin, then two small requests for each of up to 3 gauges |
| `watchCheck.ts` | (uses the watershed, rainfall and alerts files) | For each watched place when the first screen opens and every 30 minutes while it is open and visible |

The pure logic is in `src/core/rarity.ts` (rank and wording) and `src/core/watch.ts` (ordering and wording), with unit tests on recorded real answers.
