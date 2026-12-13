# Progress — Dry Sky

Running record. Update after every meaningful change. Times are Pacific.

## Status

**Phase 1 (initialization and research) and Phase 2 (product planning) are done. Waiting for Sai to approve the plan. No application code exists.**

Deadline: **Sunday 13 Dec 2026, 10:00 AM PT.** Target: submit by 9:00 AM.

## Done

### Sat 12 Dec

- 3:41 PM — Sai chose Dry Sky.
- Found the `Coding Projects` folder on the Mac and created the `Dry Sky` project folder.
- Verified data sources against their documentation (`DATA_SOURCES.md`).
- Researched case studies, scale, science and competitors (`RESEARCH.md`, `COMPETITORS.md`).
- Live tests from a real browser: the watershed service, Open-Meteo (forecast, historical forecast, previous runs, archive, geocoding), OpenFreeMap, USGS NLDI and the US weather service all answered direct browser requests.
- Replay tests on real archived data for Valencia 2024 and Texas 2025. Two findings changed the design (see `PROJECT_OVERVIEW.md`).
- Checked colour contrast for the proposed palette. All text pairs pass 4.5 to 1.
- Wrote the 13 planning documents.

## Next (after approval)

1. Sai: approve the plan and answer the web-app question.
2. Sai: create an empty **public** GitHub repository named `dry-sky`.
3. Claude: scaffold the project, set up tests and automatic deployment.
4. Claude: build the data layer, then the map screen, then replays.
5. Sai: open the link on an iPhone and react to the first working screen.

Full sequence in `ROADMAP.md`.

## Outstanding

- [ ] Plan approved by Sai
- [ ] Public GitHub repo exists
- [ ] Project scaffolded
- [ ] Watershed plus rainfall working for any pin
- [ ] Replays: Valencia 2024, Texas 2025
- [ ] Travel-time band, with a cited speed range
- [ ] Method and limits page
- [ ] Tests passing (unit and phone-size flow)
- [ ] Tested on Sai's iPhone
- [ ] README with sources, limits, AI and library credits
- [ ] 300-word description
- [ ] Demo video script; Sai records the video
- [ ] Submission form sent

## Known risks

| Risk | Plan |
|---|---|
| The watershed service is run by one person and could be slow or down | Demo events are bundled in the app; results are cached on the phone; a clear error message otherwise |
| Coarse rain data outside the US and Europe | Show the data resolution on screen; say when it is too coarse to trust |
| Running out of time | Features are tiered in `FEATURES.md`; cut from the bottom |
| Cloud build machine cannot reach the data services | Tests use recorded real responses; live checks run in the browser on Sai's Mac |
