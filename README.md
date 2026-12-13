# Dry Sky

**See the rain falling on the land that drains to you. A flood can arrive under a dry sky.**

**Try it:** https://legofan10.github.io/dry-sky/ (works on a phone; no sign-in, no keys)

Built in 24 hours for the Blind Spot Hackathon, December 2026. Theme: *"After the headlines: build for a problem that left the news and never got solved."*

<img src="docs/screens/valencia-replay.png" alt="Dry Sky replaying 29 October 2024 for Paiporta, Spain: 20 mm at the town, 85 mm averaged over its watershed, 256 mm at the wettest point upstream" width="320">

## The problem

Every rain app answers one question: is it raining where I am? A flash flood is decided by a different question: how much rain fell on the land upstream of me?

- **Paiporta, Spain, 29 October 2024.** Gauges upstream measured 771.8 mm at Turís and 605.8 mm at Chiva. At 19:03 a network of weather observers posted, "It is not raining in Paiporta but the water is reaching them from further up." The streets were already flooding. The phone alert was sent at 20:11. Paiporta lost 45 people (EFE, 29 Nov 2024). Spain's confirmed total is 241 (Spanish Government, 19 Oct 2026).
- **Guadalupe River, Texas, 4 July 2025.** The river at Hunt crested at a record 37.52 ft at 5:10 am. The flood reached Kerrville at 5:45 am and Comfort at 9:20 am (US National Weather Service).

Both filled the news for weeks. The gap they exposed is still open. A person still cannot point at where they are and see the rain upstream of them.

How many people this touches: about 1.81 billion people live where a 1-in-100-year flood would exceed 0.15 m. That is a modelled estimate, and it probably overstates exposure because it ignores flood defences (Rentschler and others, *Nature Communications*, 2022). The World Meteorological Organization estimates more than 5,000 flash-flood deaths a year (2020; no method published). We do **not** claim these deaths are rising; the best study we found sees no clear trend.

## What Dry Sky does

0. The first time, a short intro explains the idea. With your permission it then opens on **your location**, and the start screen lists your places like a weather app.
1. You drop a pin, search for a place, or use your location.
2. It draws the **watershed**: all the land whose rain runs downhill to that pin.
3. It shows three numbers for the last 6 hours, the last 24, or the next 24:
   - rain **at your pin**,
   - the **average over your watershed**,
   - the **wettest spot upstream**, with its distance and direction.
4. It shows the rain hour by hour, and where in the basin it fell.
5. It **replays real events** (Valencia 2024, Texas 2025) with archived data, next to what was actually measured and when things happened.
6. **How unusual is this?** On request it ranks the basin's rain against about two years of the same weather model's archive for that basin ("more rain than on 712 of the 730 days on record"). A rank, not a flood probability.
7. For pins in the **United States** it adds two official sources: warnings in effect at the pin and upstream (National Weather Service), and **measured river levels from the gauges that lie inside your watershed**, with the official flood level and how fast the level is changing.
8. A **watch list**: the places you choose are re-checked every time you open the app and every half hour while it stays open.
9. **Is that water heading for you?** When rain shows upstream it draws the route the water takes from the wettest spot down to your pin and gives its length along the channel. It gives **no arrival time**: we tested an estimate against all three replays and it was wrong every time (numbers in the app and in [docs/RESEARCH.md](docs/RESEARCH.md)).
10. **How serious is this?** One label in three steps: "Nothing stands out", "Worth watching", "Take this seriously". Fixed, printed rules: an official flood warning or 120 mm at the wettest point gives step 3; a flood watch, 80 mm, or most of the rain upstream gives step 2. Over 664 ordinary days for the Paiporta basin step 3 appeared on 2 days, both real storms; in the Valencia replay it appears at 12:00, eight hours before the phone alert. It is a label, not a flood forecast, and step 1 is not an all-clear.
11. **It keeps watching while it is open.** Your location and watched places are re-checked every half hour on any screen. When one moves up a step you get a band across the top and, if you allow it, a notification.
12. It says plainly what it cannot know.

**Why no predicted flood depth or percentage?** Rain is how hard the tap is running. Depth also depends on the shape of the tub and the size of the drain: soil wetness, slope, the channel where you stand. We do not have those, so any depth or percentage would be invented. We show a rank, official warnings and real gauge readings instead.

Think of a bathtub. A weather app tells you whether water is dripping on the drain. Dry Sky looks at the whole tub.

## Does it work? What we tested, including what failed

Replaying 29 October 2024 for a pin at Paiporta, with archived weather-model data. Rain up to 17:00 local time, in mm. Water reached the town at about 18:55. The alert was sent at 20:11.

| Weather model (grid size) | At the pin | Basin average | Wettest point |
|---|---|---|---|
| **AROME France (2.5 km), used in the app** | **19.7** | **85.2** | **255.6** |
| UK Met Office global (10 km) | 33.7 | 67.0 | 90.0 |
| ECMWF IFS (25 km) | 48.9 | 57.2 | 63.5 |
| ARPEGE Europe (11 km) | 75.7 | 61.7 | 91.0 |
| ICON-EU (7 km) | 120.3 | 103.4 | 128.9 |
| GFS (13 to 25 km) | 37.4 | 30.8 | 37.4 |

The first row is the app's bundled replay data, rebuilt by `npm run replays` and checked by a unit test. The other rows come from a one-off check on 12 Dec 2026 with a slightly different sample grid.

What this shows, honestly:

- **The signal was in public data.** With the fine model, the basin average was about four times the rain at the pin from 11:00 that morning, and stayed that way for the rest of the day.
- **Coarse models hide it.** Three of them put more rain on the town than on the basin average. So the app always asks for the finest model that covers the place, names it, and warns when only a coarse one exists.
- **Even the fine model is far too low.** Its wettest point is 256 mm; the gauge at Turís measured 771.8 mm.
- **An average can hide a storm.** In the Texas replay, the average over the 1,260 km² above Kerrville was 15 mm at 2 am while one sample point had 167 mm. That is why the app shows the wettest point as its own number.
- **Models misplace storms.** In the Texas replay the model's wettest point is not where the heaviest rain was reported. The app says so.

**A first false-alarm check.** A method that flags every rainy day is useless, so we ran the same 17:00 calculation for the Paiporta pin on every day the fine model's archive holds: 664 days, from 2 Feb 2024 to 30 Nov 2025 (`npm run false-alarms`; results in [docs/false-alarm-check.json](docs/false-alarm-check.json)).

| What the app would have shown at 17:00 | Days out of 664 |
|---|---|
| "Little rain shows in the data" | 605 |
| "Rain here and upstream is similar" | 52 |
| "Most of the rain fell upstream of you" or "a concentrated storm upstream" | 7 |
| Wettest upstream point at 200 mm or more | 1 (the disaster day) |

- The upstream sentences appeared on 7 days, about one day in 95. The disaster day was one of them and stood far apart: 256 mm at the wettest point against 87 mm on the next highest of the seven, and an 85 mm basin average against 36 mm.
- One other day had a similar basin average (11 Oct 2025, 87 mm). That day the model put 126 mm on the town itself, so the app would have said rain was similar here and upstream.
- We do not know whether the other six flagged days brought any flooding.

**What this is not.** One basin, one model, one time of day, and a period that includes the event. It is a first check, not a skill score. We replayed only two events, both chosen because they were disasters. These numbers are information, not a warning system.

## What it must never be mistaken for

- It never says a place is safe.
- It shows rain, not floods. No predicted depth, no extent, no arrival time, no flood probability. An arrival estimate was built, tested against the replays, found wrong by hours, and left out.
- It uses weather-model output, not measurements.
- Watershed outlines are unreliable for very small basins, flat land, cities and karst.
- It knows nothing about dams, snowmelt, storm surge, soil wetness or drains.
- It cannot alert you while it is closed. Checks and alerts only run while the app is open; background alerts need a server.
- The three-step label uses rain thresholds borrowed from Spain's weather agency. They are provisional and will be wrong for some climates. It has been tested on three floods we already knew about and one basin's ordinary days.
- Official warnings and river gauges are connected for the United States only so far.
- "How unusual" compares with two years of model archive. That is far too short to call anything a "1-in-100-year" storm.
- It does not replace official warnings.

## Is anyone else doing this? What we searched

We ran seventeen searches across the open web and restricted to the App Store, Google Play, GitHub and Product Hunt (exact queries in [docs/COMPETITORS.md](docs/COMPETITORS.md)).

**We found no public tool that shows past and forecast rain over the watershed of any pin worldwide and compares it with the pin.** Closest and related work:

| Who | What they do | What is missing for an ordinary person |
|---|---|---|
| National weather services (AEMET, US NWS, Météo-France) | Official warnings, usually by district | A yes-or-no alert; you cannot see the upstream rain |
| WMO Flash Flood Guidance System | Basin-by-basin rain guidance in 67 countries | Built for forecasters, not the public |
| [Google Flood Hub](https://support.google.com/flood-hub/answer/16811681) | River forecasts; flash-flood likelihood on a coarse grid | No watershed or upstream rain for your point |
| [Global Watersheds](https://mghydro.com/watersheds/) (Matthew Heberger) | Draws the watershed for any point | No rain. **We build on it** |
| [drainage](https://github.com/mislavkos/drainage) (open source) | US only: upstream basin and forecast at a few sampled points | Not global; no basin average, past rain or pin comparison |
| River apps (RiverApp, Rivercast, RiverAware) | River levels from gauges you pick by name | They do not find the gauges upstream of your point; small ravines have no gauge |

Limits of our search: done through a web search engine, mostly from listings and not by installing apps, and in English only. A tool in another language could have been missed.

## How it works

```
pin ──> watershed outline ──> ~70 sample points inside it ──> hourly rain at each point
            (Global Watersheds API)                            (Open-Meteo, finest model)
                                                                        │
        three numbers  <── average, wettest point, distance  <──────────┘
```

Everything runs in the browser. There is no server of ours, no database, no account and no API key. The only data that leaves your device is the coordinates of your pin and of the sample points, sent to the two services so they can answer. For pins in the United States, the pin and two upstream points also go to the National Weather Service, and the box around the basin to NOAA's river gauge service.

The extras use the same idea. "How unusual is this?" asks Open-Meteo's archive for two years of daily rain at 6 of the sample points and counts the days with less rain than now. Upstream gauges are found by asking NOAA for the gauges in the box around the basin and keeping those that fall inside the outline.

The sentence at the top of the result is chosen by four plain comparisons, printed on the app's "How this works" page. There is no hidden risk score.

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/DATA_SOURCES.md](docs/DATA_SOURCES.md), [docs/RESEARCH.md](docs/RESEARCH.md).

## Run it yourself

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
npm run dev        # open the address it prints
npm test           # 37 unit tests
npm run build      # type-check and build into dist/
npm run replays    # rebuild the replay files from the real archives
npm run false-alarms  # rerun the 664-day false-alarm check
```

A phone-size walk-through test lives in `tests/e2e/walkthrough.mjs` (needs Playwright installed separately).

## Project layout

| Path | What is there |
|---|---|
| `src/core/` | Pure logic: sampling, the three numbers, wording, units. Fully unit tested |
| `src/services/` | One file per outside service: watershed, rainfall, place search |
| `src/screens/`, `src/components/` | The interface |
| `src/data/replays/` | Replay data built from real archives by `scripts/build-replays.ts` |
| `src/design/` | Colour, type and spacing tokens |
| `tests/` | Unit tests, recorded real service answers, the walk-through |
| `docs/` | Research, competitor search log, data sources, design system, decisions, roadmap |

## Credits and declarations

**Who did what.** The author chose the problem, wrote the research brief (the questions to answer, what to record for each idea, how to score it, and the rules: verify every significant claim, never inflate a statistic, never claim that no competitor exists from a limited search), judged the results, rejected the first ideas, and made each decision in [docs/DECISIONS.md](docs/DECISIONS.md).

**AI tools.** Claude Code (Anthropic) was used for the coding and to run the large web searches against that brief; every figure used here is listed with its source in [docs/RESEARCH.md](docs/RESEARCH.md).

**No earlier code.** Everything in this repository was written after the hackathon kickoff on 12 December 2026. The commit history is complete.

**Libraries** (all open source): [React](https://react.dev) (MIT), [MapLibre GL JS](https://maplibre.org) (BSD-3-Clause), [Vite](https://vite.dev) (MIT), [TypeScript](https://www.typescriptlang.org) (Apache-2.0), [Vitest](https://vitest.dev) (MIT).

**Data and services:**

- Watershed outlines: Heberger, Matthew (2022), *Global Watersheds* (web application), mghydro.com/watersheds, built on MERIT-Hydro (Yamazaki and others, 2019; CC BY-NC 4.0 or ODbL 1.0).
- Rainfall: [Open-Meteo](https://open-meteo.com) (CC BY 4.0), free non-commercial tier, redistributing models from Météo-France, NOAA, DWD, the UK Met Office and others.
- The water's route: Global Watersheds flow-path service (same author and terrain data as the outlines). Flood-wave pace quoted in the app: our calculation from US National Weather Service gauge times; comparison figure from Marchi, Borga, Preciso and Gaume, *Journal of Hydrology* 394 (2010).
- Step thresholds: AEMET rain-warning levels as listed by [Maldita.es](https://maldita.es/clima/20241029/aviso-lluvia-nieve-aemet). Water-depth facts: US National Weather Service, [Turn Around Don't Drown](https://www.weather.gov/safety/flood-turn-around-dont-drown).
- Rain archive for "How unusual is this?": Open-Meteo Historical Forecast API (same licence).
- Official warnings: [US National Weather Service API](https://www.weather.gov/documentation/services-web-api) (public domain).
- River levels: [US National Water Prediction Service](https://water.noaa.gov/) (NOAA), many gauges run by the USGS (public domain).
- Map: [OpenFreeMap](https://openfreemap.org), © [OpenMapTiles](https://www.openmaptiles.org/), data from [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.
- Event facts: Maldita.es; Beneyto and others (Universitat Politècnica de València, 2025); Rombeek, Hrachowitz and Uijlenhoet (*HESS*, 2025); US National Weather Service; KSAT; EFE. Links are in the app and in [docs/RESEARCH.md](docs/RESEARCH.md).

**Licence.** Code: MIT. The data services keep their own licences; the free weather tier and the terrain data are for non-commercial use.

## What comes next

1. False-alarm counts for many more basins and events, checked against flood records.
2. Measured rain from radar where it exists.
3. Real background alerts for the watch list (needs a small server), and official warnings and gauges outside the United States.
4. Our own copy of the watershed service, so the app does not lean on one volunteer's server.
5. Spanish, then more languages.
6. App Store and Google Play versions.
