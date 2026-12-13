# Progress — Dry Sky

Running record. Update after every meaningful change. Times are Pacific.

## Status

**The app is built and working. Waiting on GitHub Pages being switched on so the public link goes live, then Sai's iPhone check.**

Deadline: **Sunday 13 Dec 2026, 10:00 AM PT.** Target: submit by 9:00 AM.

## Done

### Sat 12 Dec

- 3:41 PM — Sai chose Dry Sky. Planning documents written; data services verified and live-tested.
- 4:18 PM — Sai approved the plan (installable web app). Repository `legofan10/dry-sky` connected.
- Scaffolded the project (Vite, React, TypeScript). Three runtime libraries only: React, React DOM, MapLibre GL JS.
- Data layer: watershed client, rainfall client that picks the finest regional model, sampling grid, the three numbers, wording rules, units. 37 unit tests, using recorded real service answers.
- Replay data for Valencia 2024 (Paiporta) and Texas 2025 (Kerrville, Comfort), built from the real archives by `scripts/build-replays.ts`.
- Screens: map with bottom sheet, three numbers, hourly bars, replays with a time slider and sourced timeline, "How this works" page, place search, saved places, units, shareable pin links, dark mode, side-panel layout on wide screens.
- Offline: the app shell and any replay already opened work without a connection.
- Phone-size walk-through in a real browser against the live services: 20 checks pass, no console errors.
- Automatic test, build and publish workflow. Tests and build pass on GitHub; publishing waits for Pages to be enabled.
- README, licence, submission kit (description, video script, credits).

## Next

1. Sai: set Pages source to "GitHub Actions" in the repository settings.
2. Sai: run the iPhone checklist in `docs/TESTING.md` and say what feels off.
3. Claude: fixes from that feedback; final check of every number against `docs/RESEARCH.md`.
4. Sai: record the video, fill in the form, submit by 9:00 AM Sunday.

## Outstanding

- [x] Plan approved by Sai
- [x] Public GitHub repo exists
- [x] Project scaffolded
- [x] Watershed plus rainfall working for any pin
- [x] Replays: Valencia 2024, Texas 2025
- [ ] Travel-time band — **cut for version 1**: no citable speed range was found in time, and an unsourced number would break the honesty rule
- [x] Method and limits page
- [x] Tests passing (unit and phone-size flow)
- [ ] Public link live
- [ ] Tested on Sai's iPhone
- [x] README with sources, limits, AI and library credits
- [x] 300-word description and video script drafted (`docs/SUBMISSION.md`)
- [x] False-alarm check for the Paiporta pin over 664 days (`npm run false-alarms`)
- [ ] Sai records the video
- [ ] Submission form sent

## Known risks

| Risk | Plan |
|---|---|
| The watershed service is run by one person and could be slow or down | Demo events are bundled in the app; results are cached on the phone; a clear error message otherwise |
| Coarse rain data outside the US and Europe | Show the data resolution on screen; say when it is too coarse to trust |
| Running out of time | Features are tiered in `FEATURES.md`; cut from the bottom |
| Cloud build machine cannot reach the data services | Tests use recorded real responses; live checks run in the browser on Sai's Mac |
