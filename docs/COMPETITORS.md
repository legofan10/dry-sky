# Competitors — Dry Sky

Searched Sat 12 Dec 2026. The hackathon scores neglectedness on saying what you searched and what is missing, so the search log is part of the deliverable.

## Bottom line

**We found nothing that, for any pin in the world, shows past and forecast rain over that pin's watershed, compares it with rain at the pin, and estimates travel time.** One hobby project does a partial, US-only version. This is a limited web search, so it does not prove that nothing exists.

## Who else works on this problem

The demo video must name them. Honest list:

| Who | What they do | What is missing for an ordinary person |
|---|---|---|
| **National weather services** (AEMET in Spain, NWS in the US, Météo-France with [APIC and Vigicrues Flash](https://www.ecologie.gouv.fr/actualites/pluies-intenses-crues-soudaines-apic-vigicrues-flash-evoluent)) | Official warnings, usually by district or commune | You get a yes-or-no alert, sometimes late, and cannot see the upstream rain yourself |
| **WMO Flash Flood Guidance System** | Basin-by-basin rain guidance in 67 countries | Built for forecasters. Not public |
| **[Google Flood Hub](https://support.google.com/flood-hub/answer/16811681)** | River forecasts, plus a flash-flood probability for the next 24 hours on 20 km squares, mainly cities | No watershed outline, no upstream rain for your point |
| **[Global Watersheds](https://mghydro.com/watersheds/help.html)** (Matthew Heberger) | Draws the watershed for any point | Stops at the outline. No rain. We build on it and credit it |
| **[drainage](https://github.com/mislavkos/drainage)** (hobby project on GitHub, 0 stars) | US only: tap a map, get the upstream basin and the forecast at the wettest of 2 to 4 sampled points, plus official alerts | Not global, no basin average, no past rain, no comparison with your pin, no travel time. **The closest thing we found** |
| **[CW3E watershed forecasts](https://cw3e.ucsd.edu/DSMaps/DS_watershed.html)** (title only) | Rain forecasts for fixed watersheds in the western US | Fixed basins, not your pin |
| **[Ropewiki "Upstream Precipitation"](https://ropewiki.com/Upstream_Precipitation)** | An advice article for canyoneers: floods do not need a storm overhead | Advice, not a tool. It shows the need is known |

## App categories and why they do not answer the question

| Category | Examples (titles only unless noted) | Gap |
|---|---|---|
| Rain radar and rain alarms | RainViewer, Windy, MyRadar | Show rain on a map or at your point. Windy users have asked for [river catchments](https://community.windy.com/topic/23583/river-catchments-catchment-areas) and [drainage basins](https://community.windy.com/topic/18977/watershed-drainage-basins), which suggests the feature is absent |
| River gauge apps | [Rivercast](https://apps.apple.com/app/id545375951), [RiverApp](https://apps.apple.com/app/id667012473), [RiverAware](https://apps.apple.com/us/app/riveraware/id6473773718), PegelAlarm, FloodWatch India | Need a gauge. Ravines, wadis and arroyos rarely have one |
| Official alert relays | Flood Alert Watcher, UkFloodPro, Watch Duty floods | Repeat official alerts |
| Enterprise flood analytics | Floodbase, FloodMapp, Fathom, First Street | Sold to insurers and governments, not people |
| Watershed tools | Global Watersheds, [carderne/water](https://github.com/carderne/water) | Outline only |

## Why this gap probably exists (our reasoning, not evidence)

- The global watershed API only appeared in 2022, and free multi-point weather APIs are also recent. The pieces are new.
- Weather companies organise everything around your point. Hydrology agencies organise everything around gauges and official basins. The person in between belongs to neither.
- It is hard to do honestly. Coarse rain data can mislead, so serious providers avoid public-facing numbers.

## Our advantage, stated honestly

- Works for any pin, nearly worldwide, with no gauge.
- Shows its reasoning: three numbers and a map, no hidden score.
- Proves itself on real disasters, and shows where it fails.

Weaknesses: it depends on model rain that can be wrong, on one volunteer-run watershed server, and it has no alerts yet.

## Search log

Seventeen competitor searches were run, across the open web and restricted to the App Store, Google Play, GitHub and Product Hunt. Exact queries:

1. `app "upstream rainfall" watershed of your location drop a pin catchment rainfall alert flash flood`
2. `"rain upstream" OR "upstream rain" app flash flood alert canyoneering slot canyon watershed rainfall tool`
3. `watershed rain catchment rainfall app` (App Store, Google Play)
4. `watershed delineation point basin average precipitation forecast flash flood` (GitHub, Product Hunt)
5. `flash flood alert wadi OR arroyo app upstream rainfall catchment personal alert location pin`
6. `web tool click a point delineate upstream watershed show basin-average rainfall forecast global MERIT "upstream" precipitation nowcast research prototype`
7. `Windy.com OR RainViewer OR MyRadar "catchment" OR "watershed" rainfall accumulation upstream feature`
8. `upstream rainfall catchment alert flash flood app` (Product Hunt, Google Play)
9. `RiverApp OR Rivercast OR RiverAware features river gauge levels forecasts "watershed" rainfall upstream of gauge precipitation map`
10. `tool "basin-average" OR "catchment-average" rainfall for any user-selected point app global flash flood "upstream" precipitation Open-Meteo MERIT hackathon`
11. National services: Vigicrues Flash, APIC, UK "Check for flooding", AEMET app, India FloodWatch
12. `FloodMapp Floodbase Fathom "First Street" Tomorrow.io flood products consumer app upstream rainfall`
13. `upstream rainfall watershed pin flash flood "drainage basin" tap map rain forecast canyon` (four sites)
14. `"watershed" "forecast" precipitation tool "click" any location upstream area total rainfall "catchment rainfall" website kayakers OR canyoneers OR anglers`
15. `flood OR "flash flood" upstream rain watershed alert` (Product Hunt)
16. `canyon flash flood watershed rainfall upstream app "drainage" forecast canyoneering` (app stores)
17. `"catchment rainfall" alert app personal flash flood "your catchment" OR "upstream catchment" notification rainfall threshold`

## Limits of this search

- App stores were searched through a web search engine, not inside the stores.
- Most apps were judged from titles and listings, not by installing them.
- Not checked: MyRadar, AccuWeather, Tomorrow.io, the AEMET app and the UK flood service in detail.
- English-language queries only. A tool in Spanish, Hindi, Arabic or Chinese could have been missed.
