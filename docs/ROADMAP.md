# Roadmap — Dry Sky

**Deadline: Sunday 13 Dec 2026, 10:00 AM Pacific. Target: submit by 9:00 AM.**

Written Saturday at about 4:20 PM. About 17 and a half hours remain, and some of them are for sleep. Times assume the plan is approved by about 5:15 PM. If approval comes later, everything slides and we cut from the bottom of `FEATURES.md`.

Total cost of every phase below: **$0.**

## At a glance

| Phase | What | When (PT) |
|---|---|---|
| 1 | Initialization and research | Done |
| 2 | Product planning | Done, awaiting approval |
| 3 | UI/UX design | Done on paper; visual review at about 8 PM |
| 4 | Development environment | 5:15 to 5:45 PM |
| 5 | Data layer | 5:45 to 7:15 PM |
| 6 | Frontend | 7:15 to 9:15 PM |
| 7 | Core functionality | 9:15 to 11:45 PM |
| 8 | Testing and optimization | 11:45 PM to 1:15 AM; iPhone check Sunday |
| 9 | Final polish | Overnight, then Sunday 7:00 to 7:45 AM |
| 10 | Hackathon preparation and submission | Sunday 7:45 to 9:00 AM |

---

## Phase 1. Initialization and research — done

- **Tasks:** find the folder, create the project, verify data sources, research the science and competitors, live-test the services, replay-test two disasters.
- **Result:** every service answers a browser directly; two findings improved the design.
- **Completion:** the documents in this folder.

## Phase 2. Product planning — done, awaiting approval

- **Tasks:** define problem, audience, features, architecture, risks.
- **Review:** read the summary, answer the web-app question, approve.
- **Completion:** approval recorded in `DECISIONS.md`.

## Phase 3. UI/UX design

- **Tasks:** design system and wireframes (done). Visual review happens on the first real screen.
- **Time:** included in Phase 6.
- **Challenge:** resisting extra decoration.
- **Review:** ten minutes at about 8 PM looking at the first screen on an iPhone for what feels off.
- **Completion:** the look is right, or there is a list of changes.

## Phase 4. Development environment — 30 minutes

- **Tasks:** create the public repository; scaffold the project; set up tests; set up automatic deployment so every save publishes to the public link.
- **Depends on:** approval.
- **By hand (5 minutes):**
  1. Go to https://github.com/new
  2. Repository name: `dry-sky`. Choose **Public**. Leave everything else as it is. Click **Create repository**.
  3. Connect the repository to the build environment and allow it to reach the data services.
- **Challenge:** the hackathon requires a new public repository with full history, so the repository is created by hand before any code exists.
- **Completion:** a "hello" page is live at a public link and tests run on every push.

## Phase 5. Data layer — 1.5 hours

- **Tasks:** watershed client; rainfall client with model fallback; sampling grid; basin average; wettest spot; caching; error handling; unit tests with recorded real responses.
- **Depends on:** Phase 4.
- **Challenge:** choosing the finest weather model for each place; handling a slow or failed watershed service.
- **Completion:** for the Paiporta and Kerrville pins, the code reproduces the numbers in `RESEARCH.md`, and all unit tests pass.

## Phase 6. Frontend — 2 hours

- **Tasks:** map, pin, outline drawing, bottom sheet, the three numbers, hourly bars, states for loading and errors, light and dark themes.
- **Depends on:** Phase 5.
- **Challenge:** making the bottom sheet feel natural under a thumb.
- **Review:** the ten-minute review from Phase 3.
- **Completion:** a stranger can drop a pin on a phone and read the answer.

## Phase 7. Core functionality — 2.5 hours

- **Tasks:** Valencia replay with time slider; Texas replay; "then" card; method page; search; saved places; units; travel-time band if it passes its check; shareable link.
- **Depends on:** Phase 6.
- **Challenge:** the travel-time band may fail its check against real timings. If so it is cut, and the method page says why.
- **Completion:** every Tier 1 feature works; Tier 2 and 3 as time allows.

## Phase 8. Testing and optimization — 1.5 hours

- **Tasks:** full walk-through test at phone size; fix what breaks; load speed; behaviour with no connection; lead-time table for both replays; false-alarm count for one pin if time allows.
- **Depends on:** Phase 7.
- **By hand:** the iPhone checklist in `TESTING.md`, Sunday morning, ten minutes.
- **Completion:** tests pass; honesty checklist complete.

## Phase 9. Final polish — 1 hour plus feedback

- **Tasks:** spacing, wording, icon, home-screen install, accessibility pass, fixes from the iPhone test.
- **Rule:** no new features in this phase.
- **Completion:** nothing on screen that needs an apology.

## Phase 10. Hackathon preparation — Sunday 7:45 to 9:00 AM

- **Prepared overnight:** README (problem, how it works, sources, limits, what was searched, credits for AI tools and libraries), the description of at most 300 words, and a word-for-word script for the video with timings.
- **By hand (about an hour):**
  1. Read the description and script; change anything that does not sound natural.
  2. Record the screen while reading the script. On a Mac: open QuickTime Player, then File, New Screen Recording. On iPhone: add Screen Recording to Control Centre. Two to three minutes. No face needed.
  3. Upload the video somewhere that gives a link (YouTube set to Unlisted works).
  4. Fill in the submission form: paste the description, the app link, the repository link and the video link; add team name and school.
  5. Submit by 9:00 AM. The form closes at 10:00 AM with no exceptions.
- **Completion:** confirmation that the form was received.

---

## What the project needs

| Need | Detail |
|---|---|
| Software to install | **None.** The app is built in the cloud and published to a link |
| Accounts | GitHub. Nothing else |
| API keys | **None.** Every service is free and keyless |
| Previewing on an iPhone | Open the link in Safari. To make it feel like an app: Share, then "Add to Home Screen" |
| Seeing changes live | After each push to `main`, the link updates within a couple of minutes. Pull down to refresh |
| Going back to an earlier version | Every commit on GitHub is a save point, like in a video game |
| Sharing it | Send the link |
| Unavoidable costs | **$0** for the hackathon |
| Later costs, only if it becomes a real product | Apple developer account $99 a year; Google Play $25 once; a paid weather-data plan for commercial use (price not checked); a small server for alerts, a few dollars a month |

## After the hackathon

1. Alerts for saved places.
2. Measured rain where radar exists.
3. Our own watershed service.
4. Spanish, then more languages.
5. Store apps through Capacitor.
6. A fair validation study across many events.
