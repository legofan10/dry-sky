# Submission kit — Dry Sky

Everything the form asks for, in the form's own order. **Deadline: Sunday 13 Dec 2026, 10:00 AM Pacific. Aim for 9:00 AM.**

The form changed from what we planned for: the video is **2 minutes** (judges stop watching there) and the description is limited to **2000 characters**, not 300 words.

## 1. GitHub repo (it is public)

https://github.com/legofan10/dry-sky

## 2. How does your project connect to the key phrase? (two sentences max)

The 2024 Valencia flood made headlines because water reached towns where it was not raining, but when the headlines ended the public still had no way to see the rain falling upstream of them. Dry Sky is that missing tool: drop a pin anywhere on Earth and it shows the rain over the land that drains to it.

## 3. Description (maximum 2000 characters; this is 1942)

Dry Sky answers a question no weather app answers: how much rain is falling on the land that drains to me?

WHY IT MATTERS. A flash flood often hits a place where it is not raining. The rain falls upstream and the water arrives later. On 29 October 2024 floods killed 241 people in Spain. In the town of Paiporta the sky was dry. At 7:03 pm observers posted: "It is not raining in Paiporta, but the water is reaching them from further up." The phone alert came at 8:11 pm, after the water. For hours the danger was building upstream, where no ordinary person could see it. About 1.8 billion people live in flood-exposed places (a modelled estimate). Forecasters have tools that look upstream. The public has none.

WHAT IT GIVES YOU
- Your watershed on a map: the exact land whose rain runs down to you, anywhere on Earth.
- Three plain numbers: rain on you, the average upstream, and the wettest spot upstream, with the route that water takes to you.
- One plain label: Nothing stands out, Worth watching, or Take this seriously.
- Context: how unusual the rain is against two years of records and, in the US, official flood warnings and river gauges upstream of you.
- A watch list: your location and saved places are rechecked every half hour, with an alert when one moves up a step.
Free, no account, no tracking. It opens from a link on any phone.

PROOF. Replaying Valencia with the weather-model data archived from that day, Dry Sky shows 20 mm on Paiporta and 256 mm upstream by 5 pm. It says "Take this seriously" from noon: eight hours before the phone alert. Across 664 ordinary days for the same place, that top label appeared twice, both in real storms.

LIMITS. It shows rain, not floods: it does not predict water depth, never says "safe", and alerts only while it is open. So far it is tested on three past floods.

I built Dry Sky during the hackathon, using Claude Code as my tool. Every figure is sourced in the repository.

## 4. Background research

WHY A PUBLIC TOOL FOR UPSTREAM RAIN MATTERS. In a flash flood the warning sign is rain on the hills above you, not rain on you. In Paiporta the sky was dry while a gauge upstream at Turís measured 771.8 mm, and the phone alert came after the water. Forecasters could see that. Residents could not. Dry Sky gives residents the same upstream view.

EVIDENCE. Deaths: Spanish Government (241) and EFE (Paiporta, 45). The 7:03 pm post and 8:11 pm alert: Maldita.es timeline, 8 Nov 2024. Turís rainfall: Beneyto and others, Universitat Politècnica de València, 2025. Texas gauge times: US National Weather Service. 1.81 billion people flood-exposed: Rentschler, Salhab and Jafino, Nature Communications, 2022 (modelled).

WHO ELSE WORKS ON THIS, AND WHAT IS MISSING. I searched app stores, GitHub and Product Hunt with seventeen queries. Weather services warn by district. The WMO Flash Flood Guidance System looks at rain basin by basin, but it is for forecasters. Google Flood Hub forecasts rivers. Global Watersheds draws a watershed for any point but shows no rain (Dry Sky builds on it). An open-source project, "drainage", does part of this for the US only. River apps need gauges, and ravines have none. I found no public tool that shows rain over the watershed of any pin worldwide. The search was limited and in English, so one may exist.

TESTS. (1) Three past floods replayed with archived weather-model data (Paiporta 2024; Kerrville and Comfort, Texas 2025), locked by automated tests. (2) 664 ordinary days for the Paiporta basin: the top label appeared on 2, the middle one on 6. (3) An arrival-time estimate failed all three replays, so I left it out. (4) I left out flood depth and flood percentage because nothing could back them up. The label thresholds (80 and 120 mm) come from Spain's weather agency and were chosen before testing.

HOW I WORKED, AND TOOLS. I used Claude (Anthropic's AI, through Claude Code) as my tool. I chose the problem, wrote the prompts, set the rules and made each decision. Claude wrote the code, tests and documents and ran the web searches I asked for. The demo video is a recording of the real app with live data, driven by a script. No code existed before kickoff. Libraries: React, MapLibre GL JS, Vite, TypeScript, Vitest. Data: Global Watersheds (MERIT-Hydro), Open-Meteo, US National Weather Service, NOAA river gauges, OpenFreeMap and OpenStreetMap. Full sources and failed tests: docs/RESEARCH.md and docs/COMPETITORS.md in the repository.

## 5. Demo video link

Yours to add after you record your voice. The video files are in the project's shared folder (`video/`):

- `dry-sky-demo-read-along.mp4`: the demo with your lines shown underneath, each for as long as you have to say it. **Use this one.** Reading the words as they appear keeps you in time, and the words also help a judge who watches with the sound off.
- `dry-sky-demo-clean.mp4`: the same demo with no words on it, in case you prefer it.

Both are 1 minute 59 seconds. They are a recording of the real app with live data; `tests/e2e/demo-video.mjs` made them.

**Adding your voice on the Mac (iMovie, free, already installed on most Macs):**

1. Open iMovie. Click **Create New**, then **Movie**.
2. Drag the video file into the long strip at the bottom (the timeline).
3. Click at the very start of the strip. Under the picture, click the **microphone** button.
4. Click the **red button**. After the 3, 2, 1 countdown, read each line as it appears. Click the red button again at the end.
5. Not happy? Press Cmd+Z and record again. It usually takes two or three tries.
6. Top right: **Share**, then **Export File**, then **Next**, then **Save**.

**Getting the link (YouTube):** go to youtube.com, click **Create**, **Upload video**, choose the exported file, pick "No, it's not made for kids", and on the Visibility step choose **Unlisted**. Copy the link it gives you. Open that link in a private window to check that it plays without signing in.

### What to say (233 words)

| From | On screen | Say |
|---|---|---|
| 0:00 | The intro screen | "This is Dry Sky. A flash flood can arrive where it is not raining. Dry Sky shows the rain on the land that drains to you." |
| 0:12 | Valencia replay opens; the pointer rests on Paiporta | "In October 2024, floods killed 241 people in Spain. That evening, observers wrote: it is not raining in Paiporta, but the water is reaching them from further up." |
| 0:26 | Pointer goes round the outline, up the dashed line, then to the numbers and the label | "This outline is Paiporta's watershed: the land whose rain runs down to the town. The dashed line is the water's route. By 5 pm: 20 millimetres on the town, 256 upstream. The label says: take this seriously." |
| 0:42 | The time slider is dragged back to 12:00, then the timeline | "The label said so from noon. The phone alert came at 8:11 that night: eight hours later." |
| 0:51 | Start screen, "Use my location", live result for Sammamish | "It works live, for any place on Earth. Tap Use my location: this is Sammamish, Washington, and its watershed." |
| 1:00 | Search for Ubud, live result, "How unusual is this?" | "Search anywhere. This is Ubud, in Bali. More rain upstream than at the pin. How unusual is it? Dry Sky ranks it against two years of records." |
| 1:17 | Search for Skokomish, live result, "Watch this place" | "Save places, like in a weather app. The Skokomish River, in my state, has a real flood watch today. I tap Watch." |
| 1:30 | Official warning and river gauges; the alert band; the places list | "The app alerts me, and keeps checking every place on my list." |
| 1:39 | Menu, "How this works", "What it cannot do" | "Dry Sky shows rain, not floods, and never says you are safe." |
| 1:45 | "Who else works on this problem" | "Who else works on this? WMO flash flood guidance is for forecasters. Google Flood Hub is for rivers. We found no public tool for the rain upstream of you. Now anyone can look." |

Tips: speak a little slower than feels natural, and pause after each number. Paiporta is said "pie-POR-ta", Ubud "OO-bood" and Skokomish "sko-KOH-mish". You can add "where I live" after Sammamish if you want to.

**What is real in the live part.** Everything. It was recorded on Sat 12 Dec 2026 at about 7:55 PM Pacific. "Use my location" is set to the centre of Sammamish, Washington (the town, not an address), because the recording runs on a cloud computer that has no location of its own. Ubud really had 1.5 mm at the pin and 10 mm at the wettest point upstream in the last six hours, and 24 mm in the last day, more than on 684 of the 730 days on record. Its label was "Nothing stands out", so it raises no alert, and the video does not pretend it does. The alert comes from the Skokomish River, which really had a Flood Watch from the US National Weather Service (issued 12 Dec at 2:57 PM, in effect until 16 Dec at 4:00 AM Pacific) and a gauge reading of 4.78 m against a flood level of 5.03 m. If you record again another day, these will have changed.

**What is not in the video, and why.** Two minutes is the limit. Left out: the two Texas replays, the light and dark switch, and the forecast tab. The pop-up notification is also not visible, because a pop-up appears outside the page and a recording of the page cannot capture it; the band across the top is the same alert inside the app. Judges can try all of these in the app.

## 6. URL to your application

https://legofan10.github.io/dry-sky/

## 7. Starchart prize track (optional, $100)

This one has to be yours: the account is checked by email, and the prize is for real feedback from someone who used the product. Make an account at trystarchart.com with your own email, use it for ten minutes, and note three things: what confused you first, what you wanted it to do that it did not, and one thing you would change. Send those notes to Claude and it will help tighten the wording without adding anything you did not experience.
