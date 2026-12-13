# Submission kit — Dry Sky

Everything needed for the form. **Deadline: Sunday 13 Dec 2026, 10:00 AM Pacific. Aim for 9:00 AM.**

| Field | What to paste |
|---|---|
| Prototype link | https://legofan10.github.io/dry-sky/ |
| Repository | https://github.com/legofan10/dry-sky |
| Video | Your link (YouTube set to Unlisted works) |
| Team and school | Yours to fill in |
| Description | The text below |
| Credits | The paragraph at the bottom |

## Description (limit 300 words)

**Dry Sky: the rain upstream of you**

**Summary.** Drop a pin. Dry Sky outlines the land that drains to that point and shows three numbers: rain at your pin, average rain over your watershed, and the wettest spot upstream. It also replays real disasters with the data available then.

**The problem.** On 29 October 2024 a weather network posted at 7:03 pm: "It is not raining in Paiporta, but the water is reaching them from further up." Upstream, one gauge recorded 771.8 mm. Streets were already flooding. The phone alert arrived at 8:11 pm. Paiporta lost 45 people; Spain, 241. Eight months later a flood wave on the Guadalupe River in Texas took hours to reach towns downstream.

The headlines moved on. The gap did not. Every rain app still answers "is it raining on me?" A flash flood is decided by another question: how much rain fell on the land above me? Forecasters have basin tools. We found none for the public.

**What we searched.** Seventeen queries across app stores, GitHub and Product Hunt. River apps need gauges; ravines have none. Watershed tools draw outlines without rain. The closest project is a US-only hobby tool. Our search was limited.

**Does it work?** Replaying Valencia with archived weather-model data: by 5 pm, 20 mm at Paiporta, 85 mm across its watershed, 256 mm at the wettest point upstream. Three hours before the alert.

**Who it helps.** People who live, camp or drive beside rivers, ravines, wadis and arroyos. About 1.8 billion people live in flood-exposed areas (a modelled estimate).

**Limits.** Dry Sky shows rain, not floods. It never says "safe". Weather models misplace storms; coarse ones missed Valencia entirely. Over 664 archived days for this basin, an upstream message appeared on seven. One basin is not proof.

## Video script (2 to 3 minutes, about 370 words)

Record the screen and read this aloud. No face needed. Left column: what to do on screen. Right column: what to say.

| On screen | Say |
|---|---|
| The app's first screen | "This is Dry Sky. It answers a question no weather app answers: how much rain is falling on the land that drains to me?" |
| Tap "See what happened in Valencia" | "On the 29th of October 2024, floods killed 241 people in Spain. Forty-five of them were in one town, Paiporta. That evening, observers wrote: it is not raining in Paiporta, but the water is reaching them from further up." |
| Point at the outline and the dots | "This outline is Paiporta's watershed: all the land whose rain runs down to the town. These dots are rain from the weather model that was available that day." |
| Point at the three numbers | "By five in the afternoon: twenty millimetres at the town. Eighty-five averaged over the watershed. Two hundred and fifty-six at the wettest point, thirty-five kilometres upstream." |
| Pull the sheet up, show the timeline | "Water reached the streets at 6:55. The phone alert came at 8:11. That is three hours after these numbers." |
| Drag the slider back to 11:00 | "And the pattern was already there at eleven that morning." |
| Scroll to "What was actually measured" | "We are honest about the limits. The model is far too low. A real gauge measured 771 millimetres. And coarse weather models missed the pattern completely. That table is in the app." |
| Menu, open the Kerrville replay | "Texas, the 4th of July 2025. Here the average hides the storm: fifteen millimetres averaged over the basin, one hundred and sixty-seven at one point. So we always show the wettest point too." |
| Tap the brand to go home, tap the map somewhere, wait for the result | "It works live, anywhere. I drop a pin, and it draws the watershed and reads the rain: the last six hours, or the next twenty-four." |
| Open "How this works", scroll to "Who else works on this problem" | "Who else works on this? National weather services issue warnings by district. The WMO Flash Flood Guidance System does basin rainfall, but for forecasters. Google Flood Hub forecasts rivers. Global Watersheds, which we build on, draws outlines without rain. We searched app stores and GitHub and found nothing that puts this in the public's hands." |
| Scroll to "What it cannot do" | "Dry Sky never says you are safe. It shows rain, not floods. We also checked 664 ordinary days for this basin: an upstream message appeared on seven, and only the disaster day passed 200 millimetres. That is one basin, not proof. But the headlines moved on, and this question was left unanswered. Now anyone can ask it." |

Tips: speak slowly; pause after each number; if you stumble, keep going or re-record that part. Aim for 2 minutes 30 seconds.

## Credits text for the form

Built with Claude (Anthropic) through Claude Code, which wrote the code, tests and documentation under my direction and ran the web research. No code existed before kickoff. Libraries: React (MIT), MapLibre GL JS (BSD-3-Clause), Vite (MIT), TypeScript (Apache-2.0), Vitest (MIT). Data and services: Global Watersheds by Matthew Heberger, on MERIT-Hydro terrain data; Open-Meteo weather data (CC BY 4.0, non-commercial tier); OpenFreeMap, OpenMapTiles and OpenStreetMap for the map. Sources for every figure are in the repository under docs/RESEARCH.md.
