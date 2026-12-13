# Research — Dry Sky

Everything the app and the submission may claim, with where it comes from and how sure we are. Collected Sat 12 Dec 2026.

How it was gathered: Sai wrote the research brief, which set the questions, the facts to record for each idea, the scoring and the rules (verify every significant claim, never inflate a statistic, never claim that no competitor exists from a limited search). Claude Code ran the web searches against that brief. Sai judged what came back, turned down the first ideas, and chose this problem.

Labels: **Opened** means we read the page. **Title only** means we saw it in search results and did not open it. **Tested** means we ran it ourselves.

## 1. Case studies

### Valencia, Spain, 29 Oct 2024

| Fact | Value | Source | Confidence |
|---|---|---|---|
| Confirmed deaths | 241 (233 Valencia region, 7 Castilla-La Mancha, 1 Andalucía) | [Spanish Government update, 19 Oct 2026](https://www.lamoncloa.gob.es/info-dana/Paginas/2026/191026-datos-seguimiento-actuaciones-gobierno.aspx) | Opened. Older sources give 221 to 228; always quote the date |
| Deaths in Paiporta | 45 | [EFE via Valencia Plaza, 29 Nov 2024](https://valenciaplaza.com/paiporta-decreta-3-dias-luto-memoria-victimas-45-ellas-su-municipio) | Opened. The article names no counting authority. An early Guardian report said "at least 62"; we use the later figure |
| Upstream rain | Turís 771.8 mm in 14 hours; Chiva 605.8 mm | [Beneyto and others, UPV, 2025](https://gimha.upv.es/wp-content/uploads/cong-resum-Beneyto-et.-al.-JIA2025_v2.pdf) | Opened. Other sources give different stations and windows |
| Catchment | Rambla del Poyo, about 420 km², main channel about 40 km | Same | Opened |
| Rain in Paiporta | No measured figure found. AVAMET at 19:03: "En Paiporta no llueve pero el agua les llega de más hacia arriba" | [Maldita timeline](https://maldita.es/clima/20241108/cronologia-avisos-rio-magro-rambla-poyo/) | Opened |
| Flow at the upstream gauge | 151.6 m³/s at 17:25; 800.6 at 18:00; 1,686.7 at 18:25; 2,282.9 at 18:55, then the gauge was destroyed | Same | Opened |
| Water in Paiporta | Streets flooding about 18:55 to 19:00 | Same | Opened |
| Mobile alert | 20:11 | Same, and [Rombeek and others, HESS 2025](https://hess.copernicus.org/articles/29/6715/2025/) | Opened |
| Peer-reviewed analysis | Hourly catchment-average rain peaked at 30 to 35 mm/h | HESS 2025, above | Opened |

Caveat: a UPV study says Paiporta's first overflow came from two tributary ravines (Horteta and Gallego), not directly from the Poyo. Our pin's watershed should include them. To check during the build.

### Guadalupe River, Texas, 4 Jul 2025

| Fact | Value | Source | Confidence |
|---|---|---|---|
| Deaths | At least 135; sources disagree (135, 136, 139) | Wikipedia and news | Not settled. Say "at least 135" and date it |
| Camp Mystic | 27 campers and counsellors | [KSAT, 3 Aug 2025](https://www.ksat.com/news/local/2025/08/03/flood-timeline-alerts-emergency-response-and-pivotal-moments-in-july-4-tragedy-in-the-hill-country) | Opened |
| River at Hunt | Minor flood 3:00 am; record crest 37.52 ft at 5:10 am; gauge destroyed | [NWS monthly report](https://www.weather.gov/media/ewx/Hydro/MonthlyReports/E-5%20EWX%202025-07.pdf) | Opened |
| Kerrville | Minor flood 5:45 am; crest 37.48 ft at 6:45 am | Same | Opened |
| Comfort | Minor flood 9:20 am; crest 35.64 ft at 11:00 am | Same | Opened |
| Warnings | Flash Flood Warning 1:14 am; Flash Flood Emergency about 4:04 am | KSAT | Opened |

**Important.** Heavy rain fell on the camps themselves, so Camp Mystic is not an "upstream rain under a dry sky" case. The argument applies to the towns downstream. We could not verify how much rain fell at Kerrville or Comfort.

### Others (not used in version 1)

- Derna, Libya, Sept 2023: two dams failed; over 5,000 dead ([CIRES](https://cires.colorado.edu/news/dam-failures-intensified-2023-flood-tragedy-libya)). A dam failure, which rainfall data cannot foresee.
- Mai Mahiu, Kenya, April 2024 and Buckskin Gulch, Utah, March 2023: title only.

## 2. Scale

| Claim | Source | Kind |
|---|---|---|
| 1.81 billion people (23% of the world) live where a 1-in-100-year flood exceeds 0.15 m; 89% in low- and middle-income countries | [Rentschler, Salhab, Jafino, Nature Communications 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9240081) | Modelled estimate; ignores flood defences, so likely too high |
| More than 5,000 flash-flood deaths a year worldwide; flash floods are about 85% of flooding cases | [WMO, 2020](https://wmo.int/media/news/flash-flood-guidance-system-saves-lives) | Estimate, no method given. The 85% is cases, not deaths |
| US: about 88 inland flood deaths a year; 74% in flash floods; 63% of known-cause deaths in vehicles | [CIRA, 2025](https://www.cira.colostate.edu/science-stories/what-is-responsible-for-most-inland-flood-fatalities/) | Counted, 1996 to 2023 |
| No clear trend in yearly flood deaths; deaths per event are falling; flash floods are the deadliest type per event | [Jonkman and others, Natural Hazards 2024](https://link.springer.com/article/10.1007/s11069-024-06444-0) | Counted, 1975 to 2022 |

**Do not claim** that flash-flood deaths are rising, or that 1.81 billion people face flash floods specifically.

## 3. Our own live tests (Sat 12 Dec 2026, about 4:10 PM PT)

Run once from a real browser. Method: fetch the watershed for the pin, place a 12-by-12 grid over it, keep the 73 to 77 points that fall inside, and ask Open-Meteo's Historical Forecast API for hourly rain at the pin and at every point. These are quick checks, not a study.

### Valencia: rain from midnight to 17:00 local time on 29 Oct 2024, in mm

| Weather model (grid size) | At the Paiporta pin | Basin average | Wettest sample point |
|---|---|---|---|
| AROME France (about 2.5 km) | 19.7 | 88.5 | 251.1 |
| AROME France HD (about 1.3 km) | 17.4 | 89.9 | 261.6 |
| UK Met Office global (10 km) | 33.7 | 67.0 | 90.0 |
| ECMWF IFS (25 km) | 48.9 | 57.2 | 63.5 |
| ARPEGE Europe (11 km) | 75.7 | 61.7 | 91.0 |
| ICON-EU (7 km) | 120.3 | 103.4 | 128.9 |
| GFS (13 to 25 km) | 37.4 | 30.8 | 37.4 |

Reading: only the fine models show what happened, a pin with little rain under a basin with a lot. The coarse models smear the storm, and two of them put more rain on Paiporta than upstream. Even the fine model shows about 20 mm at Paiporta, where observers reported no rain, and its wettest point (251 mm) is far below the 771.8 mm gauge.

Forecast check: for one point near Chiva, the AROME forecast issued the day before predicted 240.8 mm for 29 Oct. So a strong upstream signal existed a day ahead in public data. One point, one run.

### Texas: rain from midnight 3 Jul to 2:00 am 4 Jul 2025, in mm (HRRR, 3 km)

| Pin | Watershed | At the pin | Basin average | Wettest sample point |
|---|---|---|---|---|
| Kerrville | 1,260 km² | 26.3 | 15.4 | 178.6 |
| Comfort | 2,170 km² | 60.3 | 19.3 | 150.8 |

Reading: the basin average is low because a large basin dilutes a concentrated storm. The wettest spot tells the story. This is why the app shows three numbers.

### The app's own replay data (built 13 Dec 2026 UTC by `scripts/build-replays.ts`)

The app uses its own sampling grid (about 70 points, at least one model grid cell apart), so its numbers differ slightly from the quick checks above. These are the numbers shown in the app, quoted in the README and locked by a unit test.

| Replay | Time | At the pin | Basin average | Wettest sample point |
|---|---|---|---|---|
| Paiporta, 413 km², AROME France 2.5 km, 67 points | by 17:00, 29 Oct 2024 | 19.7 mm | 85.2 mm | 255.6 mm, 35 km west |
| Kerrville, 1,260 km², HRRR 3 km, 70 points | by 02:00, 4 Jul 2025 | 26.3 mm | 14.8 mm | 166.5 mm, 11 km north |
| Comfort, 2,170 km², HRRR 3 km, 70 points | by 02:00, 4 Jul 2025 | 59.2 mm | 16.1 mm | 150.4 mm, 29 km north-west |

Hour by hour for Paiporta, the basin average was about four times the pin from 11:00 (62 mm against 13 mm) to 23:00 (110 mm against 26 mm).

Two cautions found while building:

- **Storm placement.** In the Texas archive the model's wettest point lies north of Kerrville. Reports put the heaviest rain upstream around Hunt and Ingram, to the west. The app says this in the replay.
- **Clock offsets.** The weather service reports today's UTC offset for a place, not the offset on the event day. The replay builder sets the offset that applied on the day (Central Daylight Time for Texas in July). Timestamps themselves are absolute.

### False-alarm check for the Paiporta basin (`scripts/false-alarm-check.ts`, run 13 Dec 2026 UTC)

Same pin, same 67 sample points, same model (AROME France 2.5 km), same calculation as the replay at 17:00 local time, for every day in the archive from 2 Feb 2024 to 30 Nov 2025: 664 days, none skipped for missing data. Full output: `docs/false-alarm-check.json`.

| Sentence the app would have shown at 17:00 | Days |
|---|---|
| Little rain | 605 |
| Similar here and upstream | 52 |
| Mostly upstream | 5 |
| Concentrated storm upstream | 2 |

| Threshold by 17:00 | Days |
|---|---|
| Basin average at least 20 / 30 / 50 / 85 mm | 8 / 5 / 2 / 2 |
| Wettest point at least 50 / 100 / 200 mm | 9 / 2 / 1 |

The seven days with an upstream sentence (pin / basin average / wettest, mm): 14 Aug 2024 (2.7 / 12.3 / 29.2), 3 Sep 2024 (6.4 / 14.8 / 86.8), 15 Oct 2024 (1.9 / 15.4 / 61.9), 23 Oct 2024 (58.4 / 9.3 / 58.4), **29 Oct 2024 (19.7 / 85.2 / 255.6)**, 5 Mar 2025 (8.5 / 32.3 / 78.0), 29 Sep 2025 (6.4 / 35.7 / 77.5).

The only other day with a basin average above 36 mm was 11 Oct 2025 (126.3 / 86.6 / 128.4), where the model shows heavy rain on the town itself, so the sentence is "similar".

Limits: one basin; one model; one clock time; the period includes the event; we did not check whether the other flagged days brought flooding; on 23 Oct 2024 the "wettest sample" equals the pin value, which shows the hotspot rule can fire when the storm is at the pin. It is a first check, not a skill score.

### What these tests do not show

- They use a stitched archive, which is closer to "what the model knew at the time" than to a forecast made hours ahead.
- Model rain is not measured rain.
- Two events picked because they were disasters. The false-alarm check above covers a single basin; a fair validation needs many basins and events checked against flood records (see `TESTING.md`).

## 4. The science

| Topic | What we use | Source and limits |
|---|---|---|
| Rain over an area | "Catchment-average rainfall" (also "mean areal precipitation"): the average of rain across the watershed | Term used in the HESS 2025 paper. Standard hydrology |
| Travel time | Time of concentration: how long water takes from the far end of a watershed to the outlet | [US NRCS National Engineering Handbook, Part 630 Ch. 15](https://damtoolbox.org/images/2/20/NEH15.pdf). Its formulas were built on small watersheds (up to about 50 km²). The Kerby-Kirpich method covers up to about 390 km² ([TxDOT](https://www.txdot.gov/manuals/des/hyd/chapter-4--hydrology/section-11--time-of-concentration/kerby-kirpich-method.html)). Our replay basins are larger than every valid range, so we show a **band**, never a single time |
| Official practice | Flash Flood Guidance: forecasters compare rain over small basins against how much each basin can absorb | [WMO](https://wmo.int/media/news/flash-flood-guidance-system-saves-lives): used in 67 countries, covering over 3 billion people, as a tool for forecasters, not the public |
| Rain data accuracy | Satellite rain (IMERG Early, 30-minute) underestimates heavy rain by roughly 29% to 83% and almost never detects the heaviest | [Peinó and others, Remote Sensing 2024](https://mdpi.com/2072-4292/16/3/457). Our own Valencia test above shows the model problem |
| Outline accuracy | Automatic outlines are weak for small basins, flat land, cities and karst | [Global Watersheds help](https://mghydro.com/watersheds/help.html) |
| Warning psychology | Both very many and very few false alarms worsen decisions; giving an honest likelihood improves trust and action more than cutting false alarms | [LeClerc and Joslyn, Risk Analysis 2015](https://www.stat.berkeley.edu/~aldous/157/Papers/leclerk.pdf) |

### How the app turns this into numbers

1. **Basin average** = mean of hourly rain at the sample points inside the outline.
2. **Wettest spot** = the sample point with the largest total in the window, with straight-line distance and direction from the pin.
3. **Travel band** = channel distance from the wettest area to the pin, divided by a slow and a fast flood-wave speed. The speed range still needs a citable source (open question Q4) and must be checked against the Valencia and Texas timings before it ships. If it fails that check, the feature is cut.
4. **Wording** = fixed, published rules that compare the three numbers. No hidden score.

## 5. What the app must not claim

- That it forecasts floods, depth or extent.
- That low numbers mean safe.
- A precise arrival time.
- Coverage of dam failure, snowmelt, storm surge or city drainage.
- Accuracy in flat, urban or karst terrain, or where only coarse weather models exist.
- That it replaces official warnings.

## 6. Could not verify

- Rainfall in mm at Paiporta, Kerrville and Comfort.
- A definitive Texas death toll.
- The global share of flood deaths caused by flash floods.
- A cited flood-wave speed range.
- Accuracy figures for small-basin outlines.


## Live check of the features added Sat 12 Dec, 5:40 PM PT

Run against the public site from the browser on Sai's Mac at about 5:45 PM PT (01:45 UTC, 13 Dec 2026), pin at Kerrville, Texas (30.0525, -99.1635). A quiet evening, so this shows the features working, not that they catch a flood.

- **Official warnings:** the US National Weather Service answered; none in effect at the pin or at the two upstream points.
- **Measured river levels:** three gauges returned live. Guadalupe River at Kerrville, 1.4 ft, "below flood level", official flood level 9.0 ft, steady over three hours, at the pin. Guadalupe River above Bear Creek at Kerrville, 3.2 ft, 3.5 km away and inside the watershed. Guadalupe River near Centerpoint, 4.5 ft, 8.9 km away and outside the watershed, so labelled "not upstream".
- **How unusual is this?** The archive answered in 4 seconds: 730 days of HRRR output, 13 Dec 2024 to 12 Dec 2026, averaged over 6 points. 626 of the 730 days had under 1 mm. The wettest day in that archive was 15 Jul 2026 with about 140 mm (5.5 in) averaged over the six points. This is model output; we have not checked that day against measurements.
- The same comparison for the Paiporta basin (AROME France HD) gave 11 Oct 2025 as the wettest of 730 days, 121 mm. That archive begins on 13 Dec 2024, so it does **not** contain the 29 Oct 2024 disaster. The 664-day false-alarm check above used the older, coarser AROME France archive, which does.

**What is not tested:** none of these three features has been seen during a real flood. The gauge "rate of rise" logic is tested only on a recording of a steady river.


## Can we say when upstream water arrives? Tested, and no (`scripts/arrival-check.ts`, 13 Dec 2026 UTC)

Full output: `docs/arrival-check.json`. Rule set before the test (`FEATURES.md` C2): an arrival band ships only if it matches the replay timings.

**1. Measured flood-wave pace, Guadalupe River, 4 July 2025.** Times: US National Weather Service Austin/San Antonio, monthly hydrology report for July 2025 ([form E-5](https://www.weather.gov/media/ewx/Hydro/MonthlyReports/E-5%20EWX%202025-07.pdf)). Channel distances: traced by this app's own route code between the gauge positions.

| Reach | Channel (straight line) | Flood stage to flood stage | Crest to crest |
|---|---|---|---|
| Hunt to Kerrville | 18.2 km (15.4) | 2 h 45 min, 6.6 km/h | 1 h 35 min, 11.5 km/h |
| Kerrville to Comfort | 41.0 km (27.6) | 3 h 35 min, 11.4 km/h | 4 h 15 min, 9.7 km/h |
| Hunt to Comfort | 59.0 km (42.8) | 6 h 20 min, 9.3 km/h | 5 h 50 min, 10.1 km/h |

So 6.6 to 11.5 km/h, or 1.8 to 3.2 m/s. Published comparison: a study of 25 extreme flash floods in Europe (60 basins, 9.5 to 1,856 km²) found a characteristic velocity of 3 m/s for basins under 350 km² ([Marchi, Borga, Preciso and Gaume, *Journal of Hydrology* 394, 2010](https://doi.org/10.1016/j.jhydrol.2010.07.017); figure read from the abstract). Limits: one flood, one river, three gauges; the 90 m terrain line is shorter than the real meandering river, so true water speeds were somewhat higher.

Channel distance against straight-line distance on the five routes we traced: 1.18, 1.48, 1.38 (Texas), 1.37 and 1.45 (Poyo basin).

**2. Arrival estimate against the replays.** For every sample point, its hourly model rain up to the replay's starting time was delayed by (straight-line distance × 1.4) ÷ speed, and we noted when half of that rain would be "due" at the pin.

| Replay, looking at | Half due at 3.5 / 2.5 / 1.5 m/s | What happened (sources in the replays) |
|---|---|---|
| Paiporta, 17:00 | 11:52 / 13:06 / 15:55 | Water in the streets at 18:55 |
| Kerrville, 02:00 | 01:41 / 02:10 / 03:17 | Flood stage 05:45, crest 06:45 |
| Comfort, 02:00 | 02:16 / 03:46 / 07:04 | Flood stage 09:20, crest 11:00 |

**Result: failed, three out of three, always too early.** Likely reasons: the model's rain is too light and too early compared with what gauges measured (Valencia's heaviest rain fell from about 16:00); rain kept falling after the look time; and the delay while hillsides shed water into channels is not modelled. A number that says "already passed" while the flood is still coming is worse than no number, so the app shows the route and its length and no time.


## The three-step "how serious is this" label: sources and tests (13 Dec 2026 UTC)

**Thresholds.** AEMET (Spain's weather agency) issues rain warnings at these amounts, as listed by [Maldita.es, 29 Oct 2024](https://maldita.es/clima/20241029/aviso-lluvia-nieve-aemet): in most of Spain, yellow / orange / red at 40 / 80 / 120 mm in 12 hours (15 / 30 / 60 mm in one hour); in the Valencia region 60 / 100 / 180 mm in 12 hours (20 / 40 / 90 mm in one hour). Red means "riesgo muy alto para la población" (very high risk for the population). We use 80 and 120 mm at the wettest sample point. Chosen before the tests below; not tuned after.

**Why "seriously".** US National Weather Service, [Turn Around Don't Drown](https://www.weather.gov/safety/flood-turn-around-dont-drown): "A mere 6 inches of fast-moving flood water can knock over an adult", "12 inches of rushing water" can carry away most cars, and over half of flood drownings happen in vehicles (attributed there to the CDC).

**Test 1, ordinary days** (`npm run false-alarms`, same 664 days at 17:00 for the Paiporta basin): step 1 on 656 days, step 2 on 6, step 3 on 2. The two step-3 days: 29 Oct 2024 (19.7 / 85.2 / 255.6 mm) and 11 Oct 2025 (126.3 / 86.6 / 128.4 mm). The second was, by a news headline, "the worst day" of storm (DANA) Alice with torrential rain on that coast ([El Independiente, 11 Oct 2025](https://www.elindependiente.com/futuro/meteorologia/2025/10/11/el-peor-dia-de-la-dana-alice-deja-lluvias-torrenciales-en-el-levante-y-mantiene-en-alerta-a-cuatro-comunidades/amp/); headline only, and we have not checked flooding in this basin that day).

**Test 2, replays** (locked by unit tests): Valencia reaches step 2 at 07:00 and step 3 at 12:00 on 29 Oct 2024 (water in the streets 18:55, phone alert 20:11). Kerrville and Comfort both reach step 3 at 01:00 on 4 Jul 2025 (flash flood warning 01:14; flood stage at Kerrville 05:45, at Comfort 09:20).

**Limits.** Three floods chosen because they were disasters; one basin's ordinary days; thresholds from one country's warning system applied to 6 to 24 hour windows; model rain, which coarse models got wrong for Valencia. The label has never been tested on a flood we did not already know about.
