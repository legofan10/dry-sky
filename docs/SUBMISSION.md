# Submission kit — Dry Sky

Everything the form asks for, in the form's own order. **Deadline: Sunday 13 Dec 2026, 10:00 AM Pacific. Aim for 9:00 AM.**

The form changed from what we planned for: the video is **2 minutes** (judges stop watching there) and the description is limited to **2000 characters**, not 300 words.

## 1. GitHub repo (it is public)

https://github.com/legofan10/dry-sky

## 2. How does your project connect to the key phrase? (two sentences max)

The 2024 Valencia floods made headlines because water reached towns where it was not raining, but after the headlines ended the public still had no simple way to see the rain falling upstream of them. We built Dry Sky to be that missing tool: drop a pin anywhere on Earth and it shows the rain over the land that drains to it.

## 3. Description (maximum 2000 characters; this is 1989)

Sai wrote this answer. It was then checked line by line against the tests in `docs/RESEARCH.md`. Paste everything between the two lines.

---

A storm 10 miles from your campsite could drain into a different valley, while a storm 40 miles away could send water toward you. A weather radar shows you both storms. How do you know which one to pay attention to?

We built Dry Sky to help people answer that question. Drop a pin, search for a place, or use your location. Dry Sky outlines your watershed, the area of land where water drains toward the point you selected.

The app samples hourly rainfall across that area and shows three numbers side by side. You can see how much rain fell at your pin, the average across your watershed, and the highest total we found upstream. A dashed line traces the path water could take from that spot to your pin.

A camper could check where it’s raining upstream of a campsite. A resident could monitor a creek behind their home, even if it has no river gauge. Drivers could check upstream rainfall near a low-water crossing, and a school could monitor a riverside park before a field trip. Travelers can save unfamiliar destinations and compare current rainfall with two years of archived data. Dry Sky rechecks saved places every 30 minutes while the app is open.

We replayed three past flood scenarios in Spain and Texas using archived weather model data. By 5 PM in the Valencia replay, the model estimated 20 mm of rain in Paiporta and 256 mm just 35 km upstream. That’s nearly 13 times as much rain. Dry Sky’s highest label, “Take this seriously”, showed from noon, eight hours before the official phone alert.

How often would that label appear on ordinary days? We checked Paiporta at 5 PM on 664 days. It appeared twice, once during the Valencia flood and once during Storm Alice.

We also tried estimating when floodwater would arrive. Our estimates were too early in all three replays, so we removed that feature. Dry Sky shows where rain is falling. It can’t predict whether a location will flood, tell you a crossing is safe, or replace official warnings.

Built with Claude Code.

---

## 4. Background research

Sai wrote this answer too. The same check was applied, and a "Testing Our Approach" section was added. Paste everything from "Identifying the Problem" to the end of "Tools and AI Disclosure".

---

Identifying the Problem

While researching overlooked problems that had previously received widespread media attention, we came across the October 2024 Valencia floods in Spain. The disaster resulted in 241 deaths, including 45 in the town of Paiporta alone.

What particularly stood out to us was a report published by a local weather observation network at 7:03 PM on October 29, 2024, stating that water was reaching Paiporta despite it not raining in the town at that moment. Meanwhile, an upstream weather station in Turís recorded 771.8 mm of rainfall. The official emergency phone alert was issued at 8:11 PM, after flooding had already begun.

This raised an important question for us. How could individuals recognize an approaching flooding hazard when the weather in their immediate surroundings appeared relatively normal?

To determine whether this was an isolated occurrence, we researched other flooding events and identified a similar situation during the July 2025 Texas floods. Water levels along the Guadalupe River rose at different times as floodwaters traveled downstream, impacting communities several hours apart.

Despite occurring in two geographically different regions, both disasters highlighted the importance of understanding rainfall beyond an individual's immediate surroundings. The underlying issue remained relevant long after the initial media coverage surrounding Valencia had ended.

Additionally, a 2022 study published in Nature Communications estimated that approximately 1.81 billion individuals worldwide live in areas exposed to significant flooding (a modelled estimate), demonstrating the broader scale of flood exposure.

Understanding How Upstream Flooding Occurs

To understand how these events occurred, we researched watersheds, surface runoff, and drainage patterns.

A watershed is an area of land where water drains toward a common point. When rainfall occurs, some water is absorbed into the soil, while the remaining water can travel downhill through streams, rivers, and ravines. As water from different areas accumulates, it can substantially increase water levels downstream.

Several factors influence this process, including:

* Elevation and terrain determine the direction in which water travels.
* Soil saturation influences how much additional rainfall the ground can absorb.
* Rainfall intensity and duration influence the amount of water entering drainage systems.
* Watershed size and shape influence how water accumulates and travels downstream.

Through this research, we realized that the geographical distance between a storm and an individual is insufficient to determine its relevance. A nearby storm could drain into an entirely different river system, while a more distant storm could contribute directly to rising water levels at that individual's location.

Understanding this distinction requires information that is difficult to obtain from conventional weather forecasts alone.

Evaluating Existing Solutions

Before developing Dry Sky, we wanted to determine whether individuals could already access this information through existing applications. We conducted 17 searches across the open web, application stores, GitHub, and Product Hunt to identify relevant technologies and understand their limitations.

Conventional Weather Applications

Weather applications provide localized forecasts, precipitation measurements, and interactive radar maps. However, users generally need to independently determine which surrounding areas drain toward their location. This can be particularly challenging for individuals unfamiliar with the surrounding geography.

World Meteorological Organization's Flash Flood Guidance System

The Flash Flood Guidance System incorporates rainfall measurements, soil conditions, and hydrological information to support flash flood forecasting. Although it addresses several aspects of the problem we identified, it is primarily designed for professional meteorologists and forecasting agencies.

Google Flood Hub

Google Flood Hub provides river flood forecasts and allows individuals to visualize potential flooding in supported areas. It also publishes a flash flood likelihood for the next 24 hours on a coarse grid of roughly 20 km squares, mainly for cities. Its primary purpose is forecasting flooding. We were interested in allowing individuals to independently examine rainfall throughout the watershed of any selected location, including areas surrounding smaller streams and ravines.

Global Watersheds

Global Watersheds allows users to select a geographical location and identify the surrounding land that drains toward it. This provided a valuable foundation for our project, and Dry Sky uses it to draw each watershed. However, the platform does not integrate rainfall data, requiring users to obtain and interpret meteorological information separately.

Drainage

We identified an open-source project called Drainage that addresses portions of the relationship between rainfall and drainage patterns. It is the closest project we found. However, its geographical coverage is limited to the United States.

River Monitoring Applications

River monitoring applications provide valuable information regarding current water levels and flow rates. However, these services depend on monitoring infrastructure that may be unavailable in smaller streams, ravines, and remote locations. They also generally communicate conditions at specific monitoring stations.

Identifying the Research Gap

Through our research, we realized that much of the information required to understand upstream rainfall was already publicly available. Meteorological services provided rainfall data from weather models, geographical databases contained elevation and drainage information, and hydrological tools could identify watersheds.

However, accessing and interpreting these resources together often required specialized knowledge and the use of multiple platforms.

For an individual to independently obtain this information, they would need to identify their watershed, determine which surrounding areas drain toward their location, obtain rainfall data throughout those areas, and compare it with local weather conditions.

We were unable to identify a publicly accessible application that automated this entire process for a user-selected location worldwide. Our research was limited to English-language searches, so additional solutions may exist.

This gap helped establish three primary objectives for Dry Sky.

* Accessibility: Allow individuals to understand upstream rainfall without requiring prior knowledge of hydrology or geographical drainage patterns.
* Geographical flexibility: Allow users to investigate locations beyond their immediate surroundings, including unfamiliar destinations and areas without nearby river gauges.
* Interpretability: Present the relationship between local and upstream rainfall through understandable measurements, geographical visualizations, and clearly explained classifications.

Ultimately, our research led us to focus on improving access to upstream rainfall information so individuals could better understand weather conditions that traditional localized forecasts may overlook.

Testing Our Approach

After building Dry Sky, we tested whether its output matched what actually happened.

* Historical replays: We replayed three locations from two past floods (Paiporta, Spain, in 2024, and Kerrville and Comfort, Texas, in 2025) using the weather model data archived from those days. In the Valencia replay, the highest label appeared from 12:00 PM, eight hours before the 8:11 PM phone alert. These results are locked by automated tests.
* Ordinary days: We checked the Paiporta watershed at 5 PM on 664 days. The highest label appeared on 2 days and the middle label on 6. The two days were the Valencia flood and the worst day of Storm Alice in October 2025. For the second day we confirmed heavy rain from news reports only, and did not verify flooding in that watershed.
* Arrival time: We tested an estimate of when water would arrive. It was too early in all three replays, so we removed it.
* Depth and probability: We left out flood depth and flood probability because we found no evidence that could support those numbers.

The label thresholds (80 mm and 120 mm at the wettest point) are taken from the warning levels of Spain's weather agency, AEMET. We selected them before running these tests and did not adjust them afterward. Dry Sky uses weather model estimates, not rain gauge measurements, and the model's wettest point in the Valencia replay (256 mm) is far below the 771.8 mm measured at Turís.

Research Sources

* Spanish Government and EFE: Valencia flood fatalities.
* Maldita.es, November 8, 2024: Chronological reconstruction of the Valencia floods and emergency communications.
* Maldita.es, October 29, 2024: AEMET rainfall warning levels.
* Beneyto et al., Universitat Politècnica de València, 2025: Analysis of extreme rainfall during the Valencia floods.
* US National Weather Service: July 2025 Texas flood records and river gauge timelines.
* Rentschler, Salhab, and Jafino, Nature Communications, 2022: Flood Exposure and Poverty in 188 Countries.

Complete research findings, supporting sources, technical methodology, and existing solution comparisons are available in our public repository.

* Research Documentation: https://github.com/legofan10/dry-sky/blob/main/docs/RESEARCH.md
* Existing Solution Analysis: https://github.com/legofan10/dry-sky/blob/main/docs/COMPETITORS.md

Tools and AI Disclosure

Dry Sky was developed entirely during the hackathon using Claude Code by Anthropic (the Claude AI model), which generated the code, automated tests, and technical documentation, conducted web research, and recorded the demonstration video under our direction. We chose the problem, wrote the prompts, set the rules, and made each decision. ChatGPT assisted with refining our written submission. No project code existed before the hackathon began.

Our technology stack includes React, TypeScript, MapLibre GL JS, Vite, and Vitest. Our geographical and meteorological data sources include Global Watersheds, MERIT-Hydro, Open-Meteo, the US National Weather Service, NOAA, OpenFreeMap, and OpenStreetMap.

The demonstration video is a scripted recording of the actual application. The Valencia section is a replay of archived weather model data and is labelled as one. Every other section uses live weather data. The "Use my location" step was set to the center of Sammamish, Washington. Ubud, Bali, and the Skokomish River, Washington, were searched as places, and the alert shown comes from a real US National Weather Service Flood Watch in effect on the day of recording.

---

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
