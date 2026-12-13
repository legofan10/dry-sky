# Decisions — Dry Sky

Newest at the bottom. Each entry: date, decision, why, what would change it. Status is **Proposed** until Sai approves, then **Approved**. Sai approved the whole plan, with the installable web app, on the approval card at 4:18 PM PT on Sat 12 Dec 2026.

## D1. Build Dry Sky — Approved (Sat 12 Dec 2026, 3:41 PM PT)

Sai chose Dry Sky from ten researched ideas. Earlier ideas were rejected because a chatbot could do them or the numbers were small. Dry Sky depends on live data for a specific point, and the exposed population is in the hundreds of millions.

## D2. First version is an installable web app, not a native app — Approved (Sat 12 Dec 2026, 4:18 PM PT)

**Decision.** Build a web app that works like an app on a phone: it opens from a link, fills the screen, and can be added to the home screen. Wrap it for the App Store and Google Play after the hackathon.

**Why.** Sai asked for iOS and Android with React Native, Expo, Flutter or Swift as options. We are challenging that for version 1:

- About 17 hours remain. App Store review alone usually takes longer than that, and an Apple developer account costs $99 a year.
- Judges may test the prototype. A link opens on any phone or laptop in seconds. A native build would need them to install a separate app first.
- A good map library for native apps needs a custom build, which costs hours.
- Nothing in version 1 needs a native feature.

**Analogy.** A food truck before a restaurant. Same recipe, and people can taste it tonight.

**What would change it.** Sai prefers native despite the cost in time, or a native-only feature becomes essential.

## D3. Stack: TypeScript, React, Vite, MapLibre GL JS; no backend — Approved (Sat 12 Dec 2026, 4:18 PM PT)

No server, no database, no sign-in, no API keys. Every data service was tested from a real browser and answered directly (see `RESEARCH.md`, live tests). Fewer parts means fewer things to break during a demo and nothing to pay for.

**What would change it.** A service starts refusing browser requests (then add one small proxy), or we add alerts (then a small scheduled server is needed).

## D4. Watershed from the Global Watersheds API; rainfall from Open-Meteo — Approved (Sat 12 Dec 2026, 4:18 PM PT)

Both are free, need no key, and worked in live tests. The demo events are bundled inside the app, so the replays work even if either service is down.

## D5. Show three numbers, never one risk score — Approved (Sat 12 Dec 2026, 4:18 PM PT)

Pin, basin average, wettest upstream spot with distance. Testing on Texas 2025 showed an average alone can hide a 179 mm hotspot behind a 15 mm average. A single score would be an invented number, and Sai's brief says to avoid arbitrary scoring.

## D6. Always request the finest weather model; show its resolution — Approved (Sat 12 Dec 2026, 4:18 PM PT)

Testing on Valencia 2024 showed a 7 km model reversed the true picture and a 1.3 to 2.5 km model captured it. Where only coarse models exist, the app says so.

## D7. Texas replay uses Kerrville and Comfort, not Camp Mystic — Approved (Sat 12 Dec 2026, 4:18 PM PT)

Heavy rain fell on the camps themselves, so they are not an "upstream rain" case. The downstream towns are, and the official report gives arrival times for them. Honest framing beats the more famous name.

## D8. The app never says "safe" — Approved (Sat 12 Dec 2026, 4:18 PM PT)

Missing rain in the data does not mean no flood. The wording rules are in `FEATURES.md`.

## D9. Hosting on GitHub Pages — Approved (Sat 12 Dec 2026, 4:18 PM PT)

The repo must be public anyway, GitHub Pages is free, and it needs no extra account.

## D10. No push alerts in version 1 — Approved (Sat 12 Dec 2026, 4:18 PM PT)

Alerts need a server that checks the weather while the phone sleeps. That is real work and a running cost. It is the first feature after the hackathon. The app will not pretend to have it.

## D11. Skip a separate mockup stage — Approved (Sat 12 Dec 2026, 4:18 PM PT)

Wireframes are in `USER_FLOW.md`. Instead of drawing polished mockups and then rebuilding them, the first working screen becomes the mockup Sai reviews, at about hour two of the build. This saves over an hour. If Sai wants a mockup first, we do that.

## D12. No predicted flood depth and no flood percentage; a rank against the basin's own past instead — Built, awaiting Sai's review (Sat 12 Dec 2026, about 5:40 PM PT)

Sai asked (5:17 PM PT) for "depth analysis so it can predict depth and probability of flash flood". Claude challenged this, as the development rules ask: depth needs soil wetness, slope, channel shape and local structures, none of which we have, so a depth or a percentage would be an invented number and would break "never present simulated results as real" and D5. Built instead: **"How unusual is this?"**, which ranks the basin's last 24 hours and next 24 hours against about 730 days of daily rain from the archive of the same weather model at 6 sample points. On request only (the archive call is large and can take up to a minute the first time), cached on the device for a week. The words "chance", "probability", "risk" and "safe" are barred from this text by a unit test.

## D13. Official warnings and measured river levels for the United States — Built, awaiting Sai's review (Sat 12 Dec 2026, about 5:40 PM PT)

The honest answer to "how deep?" is a measurement. For pins in the US the app now reads (a) alerts in effect at the pin and at two upstream sample points from the National Weather Service, and (b) river gauges from NOAA's National Water Prediction Service, keeping the gauges that fall **inside the watershed outline** (so their water is heading for the pin) or within 10 km of the pin, with the official flood level and the change over the last one and three hours. Both services were tested from a real browser. Outside the US the app says these are not connected and points to the WMO list of national services. Gauge level is labelled as height on the gauge's own scale, not water depth at the pin.

## D14. A watch list instead of push alerts (amends D10) — Built, awaiting Sai's review (Sat 12 Dec 2026, about 5:40 PM PT)

Sai asked for "alerts based on your location". D10 still holds: true background alerts need a server. What a server-less app can do honestly: "Save this place" became "Watch this place", and the first screen re-checks up to 5 watched places when the app opens and every 30 minutes while it is open and visible, listing places with an official flood alert or upstream rain first. Claude first said "every ten minutes"; it is 30 because each check costs about 70 weather calls and the free tier allows 10,000 a day per device. The list says in plain words that it cannot alert while closed.

## D15. Show the water's route and channel distance; no arrival time, because the estimate failed its test — Built, awaiting Sai's review (Sat 12 Dec 2026, about 5:50 PM PT)

Sai asked (5:38 PM PT) whether the app could "calculate whether the rain will reach us" from the terrain. Two parts.

**Will it reach you?** Yes by definition for any point inside the outline, and the app now says so and draws the route: when rain shows upstream, it asks the Global Watersheds flow-path service for the line from the wettest spot down to the pin and measures its length along the channel.

**When?** Not shown. `FEATURES.md` C2 set the rule in advance: an arrival band ships only if it matches the replay timings. `scripts/arrival-check.ts` tested a time-shift estimate (each sample point's hourly rain delayed by channel distance over 1.5 to 3.5 m/s) at each replay's starting time. It was wrong three times out of three, each time too early: Paiporta 11:52 to 15:55 against water in the streets at 18:55; Kerrville 01:41 to 03:17 against flood stage at 05:45; Comfort 02:16 to 07:04 against flood stage at 09:20. Too early is the dangerous direction, because it reads as "already passed". So the feature stays cut and the app says why.

What we could measure is shown "for scale" only: the 2025 Guadalupe flood wave moved 6.6 to 11.5 km/h between gauges (NWS times over our traced channel distances), in line with the 3 m/s typical of extreme European flash floods (Marchi and others, 2010). This closes open question Q4.

## Open questions

| # | Question | Who | Needed by |
|---|---|---|---|
| Q1 | Team name and school for the form | Sai | Sunday 8 AM |
| Q2 | Keep the name "Dry Sky"? | Sai | Before the README |
| Q3 | English only for version 1? | Sai | Before polish |
| Q4 | ~~Speed range for the travel-time band needs a citable source~~ Closed by D15: a measured range and a published one were found, but the arrival estimate failed its replay test and is not shown | Claude | Done |
| Q5 | Why the archived data returned nothing for the ERA5-Land model in our test | Claude | Low priority |
