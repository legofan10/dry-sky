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

## D16. A three-step "how serious is this" label (amends D5) — Built, awaiting Sai's review (Sat 12 Dec 2026, about 6:10 PM PT)

Sai asked (5:56 PM PT) for the app to "determine if it could be deadly or no". A yes-or-no on deadliness cannot be given honestly from rain data, in either direction, and a "no" would be the "safe" statement D8 forbids. But Sai has now asked three times for a plain bottom line, and a first-time user needs one. The honest form is a label for how seriously to take what the data shows:

- **Step 3, "Take this seriously":** an official flood warning in effect, or 120 mm or more at the wettest point.
- **Step 2, "Worth watching":** an official flood watch or advisory, or 80 mm or more at the wettest point, or the upstream or hotspot sentence.
- **Step 1, "Nothing stands out":** otherwise. The text says this is not an all-clear.

D5 said "never one risk score". This is a rule-based label with its rules printed in the app, not a computed score, and the three numbers stay on screen above everything else. The thresholds are AEMET's orange and red levels for 12 hours of rain in most of Spain (80 and 120 mm), chosen before the tests were run and not tuned afterwards. Tests: 664 ordinary days for the Paiporta basin gave step 3 on 2 days (the disaster and 11 Oct 2025, the worst day of storm Alice) and step 2 on 6; the Valencia replay reaches step 3 at 12:00 and both Texas replays at 01:00. Limits are stated in the app: borrowed thresholds, three known floods, one basin's ordinary days, climate-dependent.

Colour: amber only, as before. Still no red and no green.

## D17. Intro, "My location", a places list, alerts while open, and a light/dark switch — Built, awaiting Sai's review (Sat 12 Dec 2026, about 6:10 PM PT)

Sai asked for a first-time explanation, automatic use of the device's location, places "like the weather app", constant monitoring with alerts, and was unsure which of the light and dark looks was the right one.

- **Intro:** shown once on a first visit to the start screen, and from the menu. A picture, three steps, three buttons.
- **My location:** asked for only when the person taps "Use my location". After that the app uses it each time it opens and shows the result for that spot. Rounded to about 100 m. Only the on/off choice is stored, never the coordinates. It can be switched off in the menu.
- **Places:** the start screen lists My location and the watched places, each with its step, sentence and three numbers, highest step first.
- **Monitoring:** the checks now run on every screen (they used to run only on the start screen), 4 seconds after opening and every 30 minutes. When a place moves up to step 2 or 3 a band appears across the top, and a notification is sent if the person turned on alerts for the device.
- **Still true (D10):** nothing can run while the app is closed. On an iPhone that means when you leave the app. Real background alerts need a server that holds each person's places, which means accounts, cost and privacy work. That is the first job after the hackathon, and the app says plainly what it can and cannot do.
- **Light and dark:** both are right. The app follows the device, and the menu now lets the person pick.

## D18. The demo video is two minutes and is recorded by a script — Done (Sat 12 Dec 2026, about 7:05 PM PT)

Sai asked for a three-minute demo video with a natural-looking mouse. The submission form Sai pasted says judges will not watch past two minutes, so the video is 1 minute 58 seconds. It is a recording of the real built app made by `tests/e2e/demo-video.mjs`: the app talks to the real services while it is recorded and loading times are left in. The only thing added is a mouse pointer, because a browser without a screen draws none. No US place is used because the recording machine cannot reach the two US government services, and a recorded answer must never be shown as live.

Amended at about 7:25 PM PT: Sai asked for the video to show "Use my location", the two-year comparison, adding places and the places list, with a better-known rainy place than the first take's Petrópolis. Ten well-known cities were tried in the app. The recording browser is now told it is in Ubud, Bali (rain upstream at the time; the video says in words that the browser is placed there, and Sai's real location is not used because the video is public), and London is the added place (its watershed is 10,600 km² of the Thames valley). Only the location permission is granted to the recording browser, so the alerts button looks as it does for a first-time visitor. Left out of the two minutes: US warnings and gauges, the Texas replays, the theme switch and the forecast tab. Sai records the voice. The form also asks for a two-sentence link to the key phrase and a description of at most 2000 characters, so `docs/SUBMISSION.md` was rewritten to follow the form.

Amended again at about 7:45 PM PT: Sai asked for their own location (Sammamish, Washington, given by Sai for this purpose), for the US features to be shown, and for a real alert. With Sai's approval the recording machine was allowed to reach `api.weather.gov` and `api.water.noaa.gov`, so the US warnings and river gauges in the video are live requests like everything else. The location is set to the centre of the town, not an address. The added place is Skokomish, Washington, found by reading the National Weather Service's active alerts: a real Flood Watch for Mason County was in effect and the Skokomish River gauge near Potlatch read 4.78 m against a flood level of 5.03 m. Watching it makes the app's own check raise the band, which is the alert shown. The system notification itself cannot appear in a recording of the page, and the video does not pretend it does.

Amended a third time at about 8:05 PM PT: Sai asked for Bali to be shown after Sammamish in place of Skokomish, because its rain looked more severe. Bali is now shown (rain upstream, and the two-year comparison is run there), but its label was "Nothing stands out", so it raises no alert. Skokomish is kept, shortened, because it is the only place in the video where the alert truly fires. Sai also asked for the written answers to lead with benefits and scope and keep limits brief, and for the credits to say that Sai directed the work with Claude as the tool; both are done in `docs/SUBMISSION.md` and the README without removing the disclosure that Claude wrote the code and ran the searches.

## D19. The form answers are Sai's own text, fact-checked — Done (Sat 12 Dec 2026, about 8:20 PM PT)

Sai wrote the project description and the background research themselves (in a "we" voice) and asked for the final answers to be "like this". Their text is the final answer for form fields 2 to 4 (kept in the submission kit, see D20). It was checked line by line against `docs/RESEARCH.md` and `docs/COMPETITORS.md`, and only these things were changed:

- The video disclosure said the browser location was set to Ubud, Bali. That was true of an earlier take. The final video sets "Use my location" to the centre of Sammamish, Washington; Ubud and the Skokomish River are searched places.
- "Rainfall measurements" became "rainfall data" where Dry Sky is meant, because the app uses weather-model output, not gauges.
- Google Flood Hub also publishes a flash-flood likelihood on about 20 km squares, mainly for cities. The app's own "Who else" page says so, so the form does too.
- The 17 searches covered the open web as well as the app stores, GitHub and Product Hunt.
- The 1.81 billion figure is marked as a modelled estimate.
- "Three historical flooding scenarios" stays as scenarios (three places, two floods).
- Added: the noon label in the Valencia replay, a "Testing Our Approach" section (replays, 664 ordinary days, the failed arrival-time test, where the thresholds come from, and the gap between the model's 256 mm and the measured 771.8 mm), and the AEMET source.
- The AI tools are named in the "Tools and AI Disclosure" part of the research answer (see D20).

## D20. The submission kit lives outside the repository; one-sentence AI credit — Done (Sat 12 Dec 2026, about 8:25 PM PT)

Sai asked for `docs/SUBMISSION.md` to be taken out of the repository and for the AI credit to be short. The form answers, the voice-over script and the recording steps are working notes for the person submitting, not part of the tool, so they now live in Sai's project folder (`submission-kit/`, git-ignored). Earlier versions remain in the commit history, which stays complete as the rules require.

The AI credit in the README and in the form is now one sentence: Claude Code (Anthropic) was used for the coding and for large web searches. Sai is writing the form answers in their own words, so the credit lists no writing tool.

Amended at about 8:35 PM PT: Sai asked for a voice-over with full, natural sentences in place of the clipped lines. The script was rewritten (276 words) and redrawn under the same take of the video with `CAPTIONS_ONLY=1`; nothing on screen changed.

Amended at about 8:45 PM PT: Sai read that script in 100 seconds and asked for a longer one. It now has 315 words, sized to Sai's speaking pace for each scene. New lines: why the rain upstream matters, the result of the two-year comparison as shown on screen (the last day wetter than nine days out of ten, 684 of 730), the US warnings and gauges, and what was searched before saying no public tool was found. The video stays under two minutes, so the voice is cut at its pauses and each sentence is started on its own moment in the film.

Amended at about 9:00 PM PT: Sai asked for the forecast and the other features to be shown, for the light and dark look to be named as style only, and for no subtitles. A fifth take was recorded at about 8:53 PM PT (1 min 59.5 s, all live): it adds the "Next 24 h" forecast and the rain-by-hour chart at Sammamish and the light/dark switch in the menu, and the other scenes were tightened to make room. After the forecast tab is chosen it stays chosen, so Ubud and Skokomish are shown as forecasts. The script has 314 words in 32 sentences, each timed to the thing it describes; the lines that quote numbers (21 and 43 mm at Sammamish, "nine days out of ten" at Ubud) are taken from this take. The recorder now notes the second of each on-screen event (`marks` in its output) and makes the read-along version only when asked (`READ_ALONG=1`). Still left out for time: the Texas replays, the units switch, Share and the "Last 24 h" tab.

## D21. Say plainly who did what in the research — Done (Sat 12 Dec 2026, about 9:40 PM PT)

Sai asked for the repository to show their part in the research. The README, `docs/RESEARCH.md` and the roadmap now say it as it happened: Sai wrote the research brief (questions, what to record, scoring, and the rules against inflated numbers and against calling a limited competitor search complete), judged the results, turned down the first ideas and chose this problem; Claude Code ran the web searches against that brief. The credit for the searches stays, because the hackathon asks for AI tools and their use to be declared.

## Open questions

| # | Question | Who | Needed by |
|---|---|---|---|
| Q1 | Team name and school for the form | Sai | Sunday 8 AM |
| Q2 | Keep the name "Dry Sky"? | Sai | Before the README |
| Q3 | English only for version 1? | Sai | Before polish |
| Q4 | ~~Speed range for the travel-time band needs a citable source~~ Closed by D15: a measured range and a published one were found, but the arrival estimate failed its replay test and is not shown | Claude | Done |
| Q5 | Why the archived data returned nothing for the ERA5-Land model in our test | Claude | Low priority |
