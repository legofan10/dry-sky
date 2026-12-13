# Project overview — Dry Sky

## The idea in one sentence

Dry Sky shows the rain falling on the land that drains to you, because a flood can arrive under a dry sky.

## An analogy

Think of a bathtub. A weather app tells you whether water is dripping on the drain. Dry Sky looks at the whole tub: every tap that is running anywhere in it, how hard, and how far it is from the drain. You are standing at the drain.

## The problem

Rain apps answer one question: is it raining where I am? Flash floods are decided by a different question: how much rain fell on the land upstream of me? Those two places can be tens of kilometres apart.

- **Paiporta, Spain, 29 Oct 2024.** Rain gauges upstream recorded 771.8 mm at Turís and 605.8 mm at Chiva. At 19:03 the observer network AVAMET posted that it was not raining in Paiporta but water was arriving from further up. Streets were flooding at about 18:55 to 19:00. The mobile alert went out at 20:11. Paiporta lost 45 people (EFE, 29 Nov 2024); Spain's confirmed total is 241 (Spanish Government, 19 Oct 2026).
- **Guadalupe River, Texas, 4 Jul 2025.** The river at Hunt crested at a record 37.52 ft at 5:10 am. The flood wave reached Kerrville at 5:45 am and Comfort at 9:20 am, hours later and far from the heaviest rain (US National Weather Service report).

Sources and caveats for every figure are in `RESEARCH.md`.

Both events filled the news for weeks. The gap they exposed is still open: a person still cannot open an app, point at where they are, and see the rain upstream of them.

## How big is it

- About 1.81 billion people live where a 1-in-100-year flood would exceed 0.15 m. This is a modelled estimate and probably overstates exposure because it ignores flood defences (Rentschler and others, Nature Communications, 2022).
- The World Meteorological Organization estimates more than 5,000 deaths a year from flash floods (WMO, 2020; no method published).
- In the United States about 88 people a year die in inland floods; 74% of those deaths are in flash floods and 63% of deaths with a known cause involve vehicles (NWS data 1996 to 2023, analysed by CIRA, 2025).

We do not claim flash-flood deaths are rising. The best study we found sees no clear trend.

## Who it is for

1. People who live, work or sleep beside a river, ravine, wadi, arroyo or dry channel.
2. People passing through one: campers, hikers, canyoneers, drivers at low-water crossings.
3. People responsible for others: camp directors, teachers on trips, event organisers, local volunteers.

## What it does (version 1)

1. You drop a pin or use your location.
2. The app draws the watershed for that pin on the map.
3. It shows three numbers for the last 6 hours and the next 24: rain **at your pin**, **average over your watershed**, and the **wettest spot upstream** with how far away it is.
4. It gives a rough range for how long water takes to travel from the wettest area to you.
5. It replays Valencia 2024 and Texas 2025 with the data that was available then, beside the measured facts.
6. It states plainly what it cannot know.

## Why existing tools fall short

Rain radar and rain alarms look at your point. River apps need a gauge, and small ravines have none. Official alerts are issued for districts and can be late. Watershed tools draw the outline and stop. Details and the search log are in `COMPETITORS.md`.

## What is new

Joining two things that already exist but have never been joined for the public: a global watershed outline for any point, and rainfall sampled across that outline. The answer changes with every pin, so it cannot be answered by a chatbot from memory.

## What we changed after testing the idea against real data

Our first version of the idea was "it is dry where you are, but raining upstream". Testing with real archived data showed two things, and the product is better for them:

- **A basin average can hide the danger.** In Texas, the average over the 1,260 km² above Kerrville was only 15 mm at 2 am, while one part of the basin already had 179 mm. So the app shows the wettest upstream spot as well as the average.
- **Coarse weather models blur the picture.** For Valencia, a 7 km model put more rain on Paiporta than upstream, which is the opposite of what happened. A 1.3 to 2.5 km model showed 20 mm at the pin against 251 mm at the wettest upstream spot. So the app always asks for the finest model available and tells the user how fine the data is.

## What success looks like

- **Hackathon:** a judge opens the link on a phone, taps one replay, and within three seconds understands why the problem matters. Then they drop their own pin and it works.
- **Measurable:** for each replay, how many hours before the water arrived would the upstream numbers have stood out, compared with the rain at the pin? Method in `TESTING.md`.
- **Longer term:** alerts for saved places, more languages, native apps.

## What the app must never claim

- That a place is safe.
- A flood depth, extent or exact arrival time.
- That it replaces official warnings.
- That it covers dam failures, snowmelt, storm surge or city drains.

## Open questions for Sai

These need an answer from Sai, not a guess:

1. Team name and school for the submission form.
2. Keep the name "Dry Sky"?
3. Should Spanish be included in version 1, given the Valencia story? (Recommended: English only now, Spanish next.)
