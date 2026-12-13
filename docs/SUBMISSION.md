# Submission kit — Dry Sky

Everything the form asks for, in the form's own order. **Deadline: Sunday 13 Dec 2026, 10:00 AM Pacific. Aim for 9:00 AM.**

The form changed from what we planned for: the video is **2 minutes** (judges stop watching there) and the description is limited to **2000 characters**, not 300 words.

## 1. GitHub repo (it is public)

https://github.com/legofan10/dry-sky

## 2. How does your project connect to the key phrase? (two sentences max)

The 2024 Valencia flood made headlines because water reached towns where it was not raining, but when the headlines ended the public still had no way to see the rain falling upstream of them. Dry Sky is that missing tool: drop a pin anywhere on Earth and it shows the rain over the land that drains to it.

## 3. Description (maximum 2000 characters; this is 1933)

Dry Sky shows the rain falling on the land that drains to you, not only the rain falling on you.

WHY IT MATTERS. On 29 October 2024 floods killed 241 people in Spain, 45 of them in one town, Paiporta. At 7:03 pm a weather observer network posted: "It is not raining in Paiporta, but the water is reaching them from further up." A gauge upstream measured 771.8 mm. The phone alert came at 8:11 pm, after the water. In July 2025 a flood wave on the Guadalupe River in Texas took hours to reach towns downstream. About 1.8 billion people live in flood-exposed places (a modelled estimate). The headlines ended, and weather apps still only answer "is it raining on me?"

HOW IT WORKS. Drop a pin anywhere on Earth, search, or use your location. Dry Sky outlines your watershed (all the land whose rain runs downhill to that point), reads hourly rain from the finest weather model available there, and shows three numbers: rain at your pin, the average over the watershed, and the wettest spot upstream, with the route that water takes to you. One label follows fixed, published rules: Nothing stands out, Worth watching, or Take this seriously. You can keep a list of places, and it rechecks them every half hour while open. No account, no tracking, open data.

DOES IT WORK? Replaying Valencia with the weather-model data archived from that day: by 5 pm, 20 mm on Paiporta and 256 mm at the wettest point, 35 km upstream. The top label shows from noon, eight hours before the phone alert. Over 664 ordinary days for the same basin it showed on two, both real storms.

HONEST LIMITS. It shows rain, not floods. It never predicts depth, never says "safe", and cannot alert you while closed. We tested an arrival-time estimate; it failed all three replays, so we left it out and say so in the app. One basin and three floods are evidence, not proof.

Built during the hackathon with Claude Code. Every figure is sourced in the repository.

## 4. Background research

EVIDENCE. Deaths: Spanish Government (241) and EFE (Paiporta, 45). The 7:03 pm post and 8:11 pm alert: Maldita.es timeline, 8 Nov 2024. Upstream rain of 771.8 mm at Turís: Beneyto and others, Universitat Politècnica de València, 2025. Texas gauge times: US National Weather Service. 1.81 billion people flood-exposed: Rentschler, Salhab and Jafino, Nature Communications, 2022 (modelled).

WHO ELSE WORKS ON THIS, AND WHAT IS MISSING. We ran seventeen searches across app stores, GitHub and Product Hunt. Weather services warn by district. The WMO Flash Flood Guidance System looks at rain basin by basin, but it is for forecasters. Google Flood Hub forecasts rivers. Global Watersheds draws a watershed for any point but shows no rain (we build on it). An open-source project, "drainage", does part of this for the US only. River apps need gauges, and ravines have none. We found no public tool that shows rain over the watershed of any pin worldwide. Our search was limited and in English, so we may have missed one.

TESTS WE RAN. (1) Three replays (Paiporta 2024; Kerrville and Comfort, Texas 2025) using archived weather-model data, locked by automated tests. (2) 664 ordinary days for the Paiporta basin: the top label appeared on 2, the middle one on 6. (3) An arrival-time estimate failed all three replays (always too early), so it was cut. (4) We declined to show a flood depth or percentage because we could not back one with evidence. The label thresholds (80 and 120 mm) are borrowed from Spain's weather agency and were chosen before testing. Coarse weather models missed the Valencia storm, and the app says so.

TOOLS DECLARED. Built with Claude (Anthropic) through Claude Code, which wrote the code, tests and documents under my direction and ran the web research. The demo video is a recording of the real app using live data, driven by a script. No code existed before kickoff. Libraries: React, MapLibre GL JS, Vite, TypeScript, Vitest. Data: Global Watersheds (MERIT-Hydro), Open-Meteo, US National Weather Service, NOAA river gauges, OpenFreeMap and OpenStreetMap. Full sources and failed tests: docs/RESEARCH.md and docs/COMPETITORS.md in the repository.

## 5. Demo video link

Yours to add after you record your voice. The video files are in the project's shared folder (`video/`):

- `dry-sky-demo-read-along.mp4`: the demo with your lines shown underneath, each for as long as you have to say it. **Use this one.** Reading the words as they appear keeps you in time, and the words also help a judge who watches with the sound off.
- `dry-sky-demo-clean.mp4`: the same demo with no words on it, in case you prefer it.

Both are 1 minute 58 seconds. They are a recording of the real app with live data; `tests/e2e/demo-video.mjs` made them.

**Adding your voice on the Mac (iMovie, free, already installed on most Macs):**

1. Open iMovie. Click **Create New**, then **Movie**.
2. Drag the video file into the long strip at the bottom (the timeline).
3. Click at the very start of the strip. Under the picture, click the **microphone** button.
4. Click the **red button**. After the 3, 2, 1 countdown, read each line as it appears. Click the red button again at the end.
5. Not happy? Press Cmd+Z and record again. It usually takes two or three tries.
6. Top right: **Share**, then **Export File**, then **Next**, then **Save**.

**Getting the link (YouTube):** go to youtube.com, click **Create**, **Upload video**, choose the exported file, pick "No, it's not made for kids", and on the Visibility step choose **Unlisted**. Copy the link it gives you. Open that link in a private window to check that it plays without signing in.

### What to say (251 words)

| From | On screen | Say |
|---|---|---|
| 0:00 | The intro screen | "This is Dry Sky. A flash flood can arrive where it is not raining. Weather apps show the rain falling on you. Dry Sky shows the rain on the land that drains to you." |
| 0:15 | Valencia replay opens; the pointer rests on Paiporta | "On the 29th of October 2024, floods killed 241 people in Spain. Forty-five of them were in one town, Paiporta. That evening, observers wrote: it is not raining in Paiporta, but the water is reaching them from further up." |
| 0:32 | Pointer goes round the outline, up the dashed line, then to the numbers and the label | "This outline is Paiporta's watershed: all the land whose rain runs down to the town. The dashed line is the route that water takes. By 5 pm the weather model showed 20 millimetres on the town, but 256 at the wettest spot upstream. The label says: take this seriously." |
| 0:53 | The time slider is dragged back to 12:00, then the timeline | "Go back in time: at noon, the label was already at its top step. Water reached the streets at 6:55 pm. The phone alert came at 8:11." |
| 1:06 | "What was actually measured" | "We show the limits too: a real gauge measured 771 millimetres, far more than the model." |
| 1:14 | Search for Petropolis, live result, forecast, Watch this place, the places list | "It works live, anywhere. This is Petrópolis in Brazil, right now. Its watershed, the last six hours of rain, and the forecast. I can keep a list of places, like a weather app, and it rechecks them every half hour while it is open." |
| 1:36 | Menu, "How this works", "What it cannot do" | "Dry Sky shows rain, not floods, and never says you are safe." |
| 1:44 | "Who else works on this problem" | "Who else works on this? The WMO's flash flood guidance is for forecasters. Google Flood Hub forecasts rivers. We found no public tool that shows the rain upstream of you." |

Tips: speak a little slower than feels natural, and pause after each number. Petrópolis is said "peh-TROH-po-lis". The live numbers for Petrópolis were real at the moment of recording, so the script does not read them out.

## 6. URL to your application

https://legofan10.github.io/dry-sky/

## 7. Starchart prize track (optional, $100)

This one has to be yours: the account is checked by email, and the prize is for real feedback from someone who used the product. Make an account at trystarchart.com with your own email, use it for ten minutes, and note three things: what confused you first, what you wanted it to do that it did not, and one thing you would change. Send those notes to Claude and it will help tighten the wording without adding anything you did not experience.
