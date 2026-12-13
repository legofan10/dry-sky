# Progress — Dry Sky

Running record. Update after every meaningful change. Times are Pacific.

## Status

**The app is live at https://legofan10.github.io/dry-sky/. Flood depth, probability and alerts were wanted; honest versions of all three are built (see D12 to D14). The demo video is recorded with its voice-over. Next: iPhone check, upload the video, submission.**

Deadline: **Sunday 13 Dec 2026, 10:00 AM PT.** Target: submit by 9:00 AM.

## Done

### Sat 12 Dec

- 3:41 PM — Dry Sky chosen. Planning documents written; data services verified and live-tested.
- 4:18 PM — Plan approved (installable web app). Repository `legofan10/dry-sky` connected.
- Scaffolded the project (Vite, React, TypeScript). Three runtime libraries only: React, React DOM, MapLibre GL JS.
- Data layer: watershed client, rainfall client that picks the finest regional model, sampling grid, the three numbers, wording rules, units. 37 unit tests, using recorded real service answers.
- Replay data for Valencia 2024 (Paiporta) and Texas 2025 (Kerrville, Comfort), built from the real archives by `scripts/build-replays.ts`.
- Screens: map with bottom sheet, three numbers, hourly bars, replays with a time slider and sourced timeline, "How this works" page, place search, saved places, units, shareable pin links, dark mode, side-panel layout on wide screens.
- Offline: the app shell and any replay already opened work without a connection.
- Phone-size walk-through in a real browser against the live services: 20 checks pass, no console errors.
- Automatic test, build and publish workflow. Tests and build pass on GitHub; publishing waits for Pages to be enabled.
- README, licence, submission kit (description, video script, credits).

- 5:12 PM — GitHub Pages switched on. The public link is live.
- 5:17 PM — Flood depth and probability, and location alerts, were considered. Built by about 5:40 PM, with the swaps explained in `DECISIONS.md` D12 to D14:
  - "How unusual is this?": the basin's rain ranked against about two years of the same model's archive.
  - Official warnings at the pin and upstream, and measured river levels from gauges inside the watershed (United States only).
  - Watch list: watched places re-checked when the app opens and every half hour while it is open.
- Tests now: 57 unit tests, 27 walk-through checks. The cloud test machine cannot reach the two US government services, so the walk-through serves their recorded real answers there; they are checked live through a browser on a Mac.

- 5:38 PM — Question: can the app work out if and when upstream rain reaches the pin? Built by about 5:50 PM (D15): the water's route from the wettest spot is drawn on the map with its channel distance. An arrival-time estimate was tested against all three replays and failed (too early by 2 to 4 hours or more), so none is shown; the test and its numbers are on the method page and in `docs/arrival-check.json`. Tests now: 61 unit tests, 29 walk-through checks.

- 5:56 PM — Wanted: a deadly-or-not verdict, an intro for first-time users, automatic use of location, a weather-app style list of places, and constant monitoring with alerts. Built by about 6:10 PM (D16, D17): the three-step "how serious is this" label with its tests; first-time intro; "Use my location" that is remembered; places list on the start screen; checks that run on every screen with a band and optional notifications when a place moves up a step; light/dark switch. Tests now: 66 unit tests, 38 walk-through checks.

- 6:36 PM — Demo video, following the real submission form. Recorded by about 7:05 PM (D18): a 1 min 58 s silent video of the real app with live data, plus a read-along version with the voice-over lines underneath; `docs/SUBMISSION.md` rewritten to match the form (key phrase, 2000-character description, background research).
- 8:53 PM — Fifth take of the demo video (D18): adds the "Next 24 h" forecast, the rain-by-hour chart and the light/dark switch; no subtitles; 314-word script timed sentence by sentence. The voice is recorded as a memo and placed on the film sentence by sentence.
- 9:25 PM — Final video: the fifth take with the recorded voice-over, 1 min 59.6 s, no subtitles.
- 7:01 PM — The video was to show every feature and a better-known rainy place. Re-recorded by about 7:25 PM: Valencia replay, "Use my location" (browser placed in Bali, said in words), the two-year comparison, adding London, the places list with the alerts button, limits and who else. 1 min 59 s.
- 7:26 PM — Sammamish as "my location" and a real live alert. Re-recorded by about 7:45 PM with live US warnings and gauges: Sammamish and its two-year comparison, then the Skokomish River (real Flood Watch, gauge near flood level), the alert band, and the places list.
- 7:48 PM — Bali in the video and clearer, benefits-first answers. Re-recorded by about 8:05 PM (Sammamish, then Bali with the two-year comparison, then the Skokomish flood watch and alert); description and research answers rewritten.

## Next

1. Run the iPhone checklist in `docs/TESTING.md` and note what feels off.
2. Fixes from that check; final check of every number against `docs/RESEARCH.md`.
3. Upload the video, fill in the form, submit by 9:00 AM Sunday.

## Outstanding

- [x] Plan approved
- [x] Public GitHub repo exists
- [x] Project scaffolded
- [x] Watershed plus rainfall working for any pin
- [x] Replays: Valencia 2024, Texas 2025
- [x] Water's route and channel distance from the wettest spot to the pin
- [x] Three-step "how serious is this" label, intro, My location, places list, alerts while open, light/dark switch
- [ ] Travel-time band — **cut after testing** (D15): a sourced speed range was found, but the arrival estimate was wrong in all three replays
- [x] Method and limits page
- [x] Tests passing (unit and phone-size flow)
- [x] Public link live
- [x] "How unusual is this?", official US warnings, upstream river gauges, watch list
- [ ] Tested on a real iPhone
- [x] README with sources, limits, AI and library credits
- [x] Form answers: description (1,964 of 2,000 characters) and background research, fact-checked (D19); kept with the timed video script in the submission kit, outside the repository (D20)
- [x] False-alarm check for the Paiporta pin over 664 days (`npm run false-alarms`)
- [x] Silent 2-minute demo video recorded from the live app (D18)
- [x] Voice-over recorded and placed on the film
- [ ] Video uploaded (steps in the submission kit)
- [ ] Submission form sent

## Known risks

| Risk | Plan |
|---|---|
| The watershed service is run by one person and could be slow or down | Demo events are bundled in the app; results are cached on the phone; a clear error message otherwise |
| Coarse rain data outside the US and Europe | Show the data resolution on screen; say when it is too coarse to trust |
| Running out of time | Features are tiered in `FEATURES.md`; cut from the bottom |
| Cloud build machine cannot reach the data services | Tests use recorded real responses; live checks run in a browser on a Mac |
