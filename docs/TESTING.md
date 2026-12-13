# Testing — Dry Sky

Two different questions:

1. **Does the code do what we meant?** (software testing)
2. **Is what we meant true?** (scientific validation)

Honesty is a judged criterion, so the second matters as much as the first.

## 1. Software testing

**Analogy.** Unit tests are like tasting each ingredient. The walk-through test is like eating the finished dish. The iPhone check is like serving it to a guest.

| Layer | Tool | What it checks | When it runs |
|---|---|---|---|
| Unit tests | Vitest | Every function in `src/core/`: point-inside-outline, sample grid, basin average, wettest spot, distance, travel band, wording rules, unit conversion, parsing "1,260" as a number | After every meaningful change, and on every push |
| Service tests | Vitest with recorded real responses | That we read the services' answers correctly, including errors (pin in the sea, server down, empty data) | Same |
| Walk-through | Playwright at 390 by 844 px (iPhone size) | Open app, open replay, drag the slider, drop a pin, see three numbers, open the method page. No errors in the browser console | Before every deploy |
| Type check | TypeScript | No type errors | On every push |
| Real phone | Sai's iPhone, Safari | Touch feel, sheet dragging, text size, add to home screen, dark mode, location permission | At the first working screen and before submission |
| Live services | The browser on Sai's Mac | That the real services still answer | Before recording the video |

The walk-through also covers "How unusual is this?" (against the live archive), the watch list, and a United States pin with official warnings and river gauges. The cloud machine that runs it cannot reach `api.weather.gov` or `api.water.noaa.gov`, so for those two the walk-through tries the live service and falls back to the recorded real answers, and prints which one it used. On that machine the Kerrville pin therefore shows a recorded Florida flood warning: that is a layout check only. The live behaviour of both services is checked through the browser on Sai's Mac.

Recorded responses are real ones captured from the services, saved with the date and address they came from. They are never invented.

### Rules for running tests

- After a failure, re-run only the failed tests while fixing.
- Do not re-run a passing suite if nothing changed.
- A test is never skipped or deleted to make a run pass.

### iPhone checklist for Sai (about ten minutes)

1. Open the link in Safari. The first time, an intro appears. Read it once: does it make sense? Tap "Use my location" and allow it. Does the map show your area with an outline and a label such as "Nothing stands out"?
2. Tap "See what happened in Valencia". Do you understand the screen without explanation?
3. Drag the time slider. Does it follow your finger?
4. Go back and tap the map somewhere you know. Does an outline appear? Does it look believable?
5. Pull the sheet up and down. Smooth?
6. Tap Share, then "Add to Home Screen". Open it from the home screen. Does it fill the screen?
7. Turn on dark mode in Control Centre. Still readable?
8. Make the phone's text larger in Settings. Anything cut off?
9. Turn on aeroplane mode and open the app. Do the replays still work?
10. (Aeroplane mode off again.) Search for "Kerrville", pull the sheet up and scroll down. Do you see "Official warnings" and "Measured river levels" with real gauges?
11. On the same screen tap "Compare with the last two years". Does an answer appear within a minute, and does the sentence make sense to you?
12. Open the Valencia replay again. Can you see the dashed line from the ringed wettest spot to the town? Pull the panel up: does "Is that water heading for you?" make sense?
13. In the Valencia replay, is "Take this seriously" shown above the sentence? Drag the slider to early morning: does it change to "Nothing stands out"?
14. Menu, "Appearance": try Light and Dark. Both should be readable.
15. Tap "Watch this place", then tap "Dry Sky" at the top left. Is Kerrville on "Your watch list" with its three numbers?

Tell Claude anything that confused you. Confusion is a bug.

## 2. Scientific validation

### The claim we want to test

"For a point downstream, rain over its watershed gives earlier and clearer warning than rain at the point."

### What we have so far (quick checks, not a study)

| Event | At the pin | Basin average | Wettest upstream | Water arrived | Official alert |
|---|---|---|---|---|---|
| Paiporta, by 17:00 on 29 Oct 2024 (AROME 2.5 km) | 19.7 mm | 88.5 mm | 251.1 mm | about 18:55 | 20:11 |
| Kerrville, by 2:00 am on 4 Jul 2025 (HRRR 3 km) | 26.3 mm | 15.4 mm | 178.6 mm | 5:45 am | Warning 1:14 am, Emergency about 4:04 am |
| Comfort, same time | 60.3 mm | 19.3 mm | 150.8 mm | 9:20 am | same |

Sources in `RESEARCH.md`.

### What a proper test needs (and what we can do by Sunday)

1. **Lead time.** For each event, find the first hour when the upstream numbers crossed a fixed trigger, and the first hour the pin number did. Lead time is arrival time minus that hour. *Doable for both replays.*
2. **False alarms.** Run the same trigger over a long ordinary period for the same pins (for example every day of 2024) and count how often it fires when nothing happened. A trigger that fires every rainy week is useless. *Done for the Paiporta pin over 664 days: an upstream sentence on 7 days, and only the disaster day at 200 mm or more at the wettest point. Details in `RESEARCH.md`.*
3. **More events.** Two disasters chosen because they were disasters prove little. A fair test needs many events, including ones the method misses. *After the hackathon.*
4. **Measured rain.** Compare model rain with gauges. For Valencia the model's wettest point (251 mm by 17:00) is far below the 771.8 mm gauge total. *Stated in the app.*

### Known ways it can be wrong

| Failure | Example | What the app does |
|---|---|---|
| **Miss:** the model puts the storm in the wrong place or makes it too weak | Coarse models for Valencia | Uses the finest model; shows grid size; never says safe |
| **False alarm:** lots of rain upstream that soaks in or is held by a reservoir | Dry soil, big dams | Says rain is not the same as flood; no flood prediction |
| **Wrong outline** | Flat land, cities, karst, a pin just off the stream | Shows the area and outlet; warns on tiny basins |
| **Average hides a hotspot** | Kerrville: 15 mm average, 179 mm hotspot | Shows the wettest spot as its own number |
| **Old data** | Model run several hours old | Shows data age |
| **Missing data** | Service down | Says so; shows nothing in place of numbers |

### Honesty checklist (run before submission)

- [ ] Every number in the app, README, description and video script appears in `RESEARCH.md` with a source.
- [ ] Replays are labelled "archived model data" and show the gauge figure next to them.
- [ ] The words "safe" and "danger" appear nowhere as a verdict.
- [ ] The method page lists the models that failed our test.
- [ ] The README states what was searched for competitors and the limits of that search.
- [ ] The README states what is not validated (false alarms beyond one basin, more events).
- [ ] AI tools, libraries, data sources and licences are credited.
- [ ] Nothing in the demo is simulated. If a part is bundled data, the video says so.
