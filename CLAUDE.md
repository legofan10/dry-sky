# CLAUDE.md — Dry Sky

This file is the standing context for any Claude Code session opened in this folder. Read it first, then `docs/PROGRESS.md` (what is done, what is next) and `docs/DECISIONS.md` (what was decided and why).

## What this project is

**Dry Sky** shows you the rain that is falling on the land that drains to where you are standing, not only the rain falling on you.

You drop a pin. The app outlines the watershed (all the land whose rain runs downhill to that pin), then shows three numbers: rain at your pin, average rain over the watershed, and the wettest spot upstream with its distance. It covers the last hours and the forecast. It also replays real disasters with the data that existed at the time.

It exists because flash floods often arrive where it is not raining. In Paiporta, Spain, on 29 Oct 2024 a weather observer network posted at 19:03, "En Paiporta no llueve pero el agua les llega de más hacia arriba" (it is not raining in Paiporta but the water is reaching them from further up). The phone alert came at 20:11.

## Why it is being built

Entry for the **Blind Spot Hackathon**. Kickoff phrase: "After the headlines: build for a problem that left the news and never got solved."

- **Deadline: Sunday 13 Dec 2026, 10:00 AM Pacific. No late submissions.**
- Judged on Importance (weighted most), Build (a rough working tool beats a polished idea), Neglectedness (say what was searched and what is missing), Honesty (claims match evidence, limits stated).
- Needs: a new **public** GitHub repo with full history, a deployed prototype link, a README, a narrated demo video of **2 minutes at most** (the form says judges stop watching there) that also names who else works on the problem, a two-sentence link to the key phrase, a description of at most **2000 characters**, a background-research answer, and a declaration of AI tools, libraries and licences. The form answers and the voice-over script are kept in the submission kit, outside the repository (D20).

Long-term aim: a real consumer product on iOS and Android.

## Who you are working with

The owner is Sai, who prefers plain words, **analogies**, tips and step-by-step help over jargon. Claude writes the code. Explain what you did and why in simple sentences. When Sai must do something by hand, give exact clicks.

## Current state

Sai approved the plan on Sat 12 Dec 2026 at 4:18 PM PT (installable web app). The build follows `docs/ROADMAP.md`. Check `docs/PROGRESS.md` for what is done.

## Key decisions so far (details in docs/DECISIONS.md)

1. First version is an **installable web app** (opens from a link, can be added to a phone's home screen), not a native App Store app. Native wrapping comes after the hackathon.
2. Stack: TypeScript, React, Vite, MapLibre GL JS. No backend, no database, no accounts, **no API keys** in version 1.
3. Watershed outline from the Global Watersheds API (mghydro.com). Rainfall from Open-Meteo, always asking for the finest regional weather model available at that place.
4. The result is **three numbers** (pin, basin average, wettest upstream spot), not one risk score.
5. The app never says "safe" and never predicts flood depth or extent.
6. Replays use real archived model data, labelled as such, shown next to published gauge measurements.
7. No predicted depth and no flood percentage (Sai asked; declined in D12 because it would be an invented number). In their place: "How unusual is this?" (a rank against about two years of the same model's archive for the basin), official US warnings at the pin and upstream, and measured levels from US river gauges inside the watershed.
8. "Saved places" is a **watch list**: re-checked when the app opens and every 30 minutes while open. It is not a background alert and says so (D14).
9. The app draws the water's **route** from the wettest spot to the pin and gives its channel length, but **no arrival time**: the estimate failed its replay test (D15, `npm run arrival-check`). Do not add a time without re-running that test and passing it.
10. A three-step label, "Nothing stands out / Worth watching / Take this seriously", answers Sai's "could it be deadly?" (D16). Fixed printed rules (official flood warning or 120 mm at the wettest point for step 3; watch, 80 mm or upstream rain for step 2). Never a yes/no on deadliness, never "safe"; step 1 says it is not an all-clear. Do not change the thresholds without re-running `npm run false-alarms` and the replay tests.
11. First-time intro; "Use my location" (opt-in, remembered, rounded to about 100 m, never stored); start screen lists My location and watched places; checks run on every screen every 30 minutes with a band and optional notification when a place moves up a step; light/dark switch in the menu (D17). Nothing runs while the app is closed.

## Development rules (Sai's words, keep verbatim)

- Prioritize the core functionality above unnecessary features.
- Maintain the established visual identity.
- Keep the interface clean and intentional.
- Use real data whenever available.
- Never fabricate functionality or present simulated results as real.
- Avoid unnecessary dependencies.
- Write modular, maintainable code.
- Protect API keys and sensitive information.
- Minimize unnecessary operating costs.
- Test functionality after meaningful changes.
- Maintain compatibility with mobile devices.
- Update project documentation after significant decisions.
- Challenge my suggestions when a better alternative exists.
- Avoid unnecessary architectural complexity.
- Preserve existing working functionality when implementing changes.
- Maintain a running record of progress and outstanding tasks.

## Rules that follow from the above

- **Honesty is a judged criterion.** Every number shown in the app or written in the README must trace to a source in `docs/RESEARCH.md` or `docs/DATA_SOURCES.md`. If something is modelled, estimated or unverified, say so on screen.
- Never commit secrets. Version 1 needs none. If one is ever needed, it goes in a `.env` file that is listed in `.gitignore`, and never in the browser bundle.
- Never send anything to a third party except the pin's coordinates, which the watershed and weather services need. No analytics, no tracking.
- After each meaningful change: run the tests, then update `docs/PROGRESS.md`. After each decision: add a dated entry to `docs/DECISIONS.md`.
- Before adding a dependency, ask: can 30 lines of our own tested code do this? If yes, write the 30 lines.
- Phone first. Design and test at 390 px wide before anything else.
- Small commits with clear messages. The public history is part of the submission.
- The README and everything in `docs/` describe the project, its tests and its research in a neutral voice. No names and no narration of who asked for or did what; the tools used are declared in the submission form and listed in the README credits.

## Map of the documents

| File | What it holds |
|---|---|
| `docs/PROJECT_OVERVIEW.md` | The idea, the problem, who it is for, what success means |
| `docs/RESEARCH.md` | Evidence: scale, case studies, the science, live test results, limits |
| `docs/COMPETITORS.md` | What exists, what is missing, the exact searches run |
| `docs/DATA_SOURCES.md` | Every data service: what it gives, limits, licence, backups |
| `docs/ARCHITECTURE.md` | Stack, diagram, how data flows, project structure |
| `docs/FEATURES.md` | Features in four tiers, with what was cut and why |
| `docs/DESIGN_SYSTEM.md` | Colours, type, spacing, components, motion, accessibility |
| `docs/USER_FLOW.md` | Screens, wireframes, the user's journey |
| `docs/TESTING.md` | How we check the code and how we check the science |
| `docs/ROADMAP.md` | Ten phases with times, and what the project needs |
| `docs/DECISIONS.md` | Dated log of decisions and open questions |
| `docs/PROGRESS.md` | Running record of done and outstanding work |

## Commands

| Command | What it does |
|---|---|
| `npm install` | Downloads the libraries (once) |
| `npm run dev` | Runs the app on your computer while developing |
| `npm test` | Runs the unit tests |
| `npm run build` | Type-checks and builds the app into `dist/` |
| `npm run replays` | Rebuilds the replay files from the real archives (needs network) |
| `npm run false-alarms` | Re-runs the 664-day false-alarm check for the Paiporta basin (needs network) |
| `NODE_USE_ENV_PROXY=1 node tests/e2e/demo-video.mjs` | Records the silent 2-minute demo video of the built app with live data (needs the preview server, Playwright and ffmpeg) |
| `npm run arrival-check` | Re-runs the flood-wave pace and arrival-time tests behind D15 (needs network) |

In a sandbox that needs a proxy for Node's fetch, prefix network scripts with `NODE_USE_ENV_PROXY=1`.

## Code conventions

- Imports name the file exactly, with its `.ts` or `.tsx` ending, so the same code runs in Node scripts and in the browser build.
- `src/core/` is pure logic: no network, no screen code. Everything there has unit tests.
- `src/services/` has one file per outside service (`watershed`, `rainfall`, `geocode`, `history`, `alerts`, `gauges`; `watchCheck` strings them together for the watch list). Parsing is a separate, tested function from fetching.
- Recorded real answers for tests live in `tests/fixtures/`. Never invent fixture data.
- All colours, type sizes and spacing come from `src/design/tokens.css`.
