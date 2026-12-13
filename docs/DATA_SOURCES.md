# Data sources — Dry Sky

Checked on Sat 12 Dec 2026. Three levels of confidence are used:

- **Tested** — we called it from a real browser today and saw the answer.
- **Documented** — read on the provider's own documentation page today.
- **Unverified** — from memory or a search-result title only. Must be checked before we rely on it.

## Summary

| Need | Primary | Backup |
|---|---|---|
| Watershed outline | Global Watersheds API (mghydro.com) | Bundled outlines for replays; USGS NLDI in the US; our own copy of the open-source code later |
| Recent and forecast rain | Open-Meteo Forecast API, finest regional model | Open-Meteo default "best match" model |
| Replays | Open-Meteo Historical Forecast and Previous Runs APIs, saved into the app | Published gauge figures shown alongside |
| Map | MapLibre GL JS with OpenFreeMap | MapTiler free tier (needs a key; unverified terms) |
| Place search | Open-Meteo Geocoding API | Drop the pin by hand |

| "How unusual is this?" | Open-Meteo Historical Forecast API, daily totals, same model as the live rain | Feature shows an error and nothing else changes |
| Official warnings (US) | US National Weather Service alerts API | Link to weather.gov |
| Measured river levels (US) | NOAA National Water Prediction Service API | None; the section says no gauge was found |

| The water's route to the pin | Global Watersheds flow-path API (`/app/flowpath_api`), same terrain data as the outline | No line is drawn; the text still explains the outline |

All of these are free and need no key.

---

## 1. Global Watersheds API

| | |
|---|---|
| Maintainer | Matthew Heberger, an individual. Donation-funded, about $25 a month hosting, no uptime promise. Described as "experimental and subject to change" (Documented) |
| Docs | https://mghydro.com/watersheds/help.html |
| Data | Outline of the land draining to a point, from MERIT-Hydro terrain data at about 90 m; also upstream rivers and the downstream flow path |
| Coverage | Nearly global. Excludes Greenland, Antarctica and some small islands such as Hawaii and the Azores (Documented) |
| Requests | `https://mghydro.com/app/watershed_api?lat=39.43&lng=-0.415&precision=high`; also `/app/upstream_rivers_api` and `/app/flowpath_api`. Options: `precision` low or high, `simplify`, `beautify` |
| Returns | GeoJSON. The outline carries `area_km2` (as text, with commas: "1,260"), `outlet_lat`, `outlet_lng` |
| Key / price | None / free |
| Rate limits | Not stated anywhere |
| Browser access | **Tested: works.** Three endpoints answered direct browser requests in 1.2 to 1.7 seconds; a repeat was near-instant |
| Tested results | Paiporta pin: 413 km² (published figure for the Rambla del Poyo catchment is about 420 km²). Kerrville: 1,260 km². Comfort: 2,170 km² |
| Licence | Service has no warranty. Underlying MERIT Hydro data: CC BY-NC 4.0 or ODbL 1.0. Cite: Heberger, Matthew (2022), Global Watersheds (web application), mghydro.com/watersheds |
| Limits | Small watersheds "can be notably wrong". Unreliable on flat land, in cities, in karst and where canals move water. The outlet can snap a kilometre or more from the pin. Low precision does not end at the pin. Basins over 50,000 km² are forced to low precision |
| Difficulty | Easy |

**How we use it.** One call per new pin, high precision. Cache the outline on the phone. Show the area and where the outlet snapped to, so the user can see if the pin landed on the wrong channel.

## 2. Open-Meteo Forecast API

| | |
|---|---|
| Maintainer | Open-Meteo (open source, AGPLv3 server) |
| Docs | https://open-meteo.com/en/docs |
| Data | Hourly `precipitation` in mm (rain plus showers plus snow, total for the preceding hour), also rain probability. 15-minute data is native only in North America and Central Europe |
| Models | Many national models. Finest: HRRR 3 km (US), AROME 1.3 to 2.5 km (France and nearby, including eastern Spain), ICON-D2 2 km (Central Europe), UKMO 2 km (UK). Elsewhere 9 to 25 km global models (Documented) |
| Time range | Up to 92 past days and 16 forecast days in one call (Documented) |
| Many points at once | Yes, comma-separated coordinates. **Tested with 108 points in one request.** Maximum not stated |
| Update frequency | Hourly to six-hourly, depending on the model |
| Key / price | None / free for non-commercial use, "for evaluation and prototyping" |
| Rate limits | 600 a minute, 5,000 an hour, 10,000 a day, 300,000 a month per network address. Heavy requests count as more than one call (Documented). How multi-point requests are counted: Unverified |
| Browser access | **Tested: works** |
| Licence | Data CC BY 4.0. Attribution required on screen |
| Limits | This is **model output, not measurement**. Storm cells are often misplaced or smoothed. See the Valencia test in `RESEARCH.md` |
| Difficulty | Easy |

**How we use it.** One request per pin with the pin plus up to about 100 sample points, asking for the finest model first and falling back to "best match".

## 3. Open-Meteo Historical Forecast API and Previous Runs API

| | |
|---|---|
| Docs | https://open-meteo.com/en/docs/historical-forecast-api |
| Data | Historical Forecast: the first hours of every archived model run stitched together, which is close to what the model believed at the time. Previous Runs: what the forecast issued one or two days earlier said |
| Requests | `https://historical-forecast-api.open-meteo.com/v1/forecast?...&start_date=2024-10-29&end_date=2024-10-29&hourly=precipitation&models=meteofrance_arome_france` and `https://previous-runs-api.open-meteo.com/v1/forecast?...&hourly=precipitation_previous_day1` |
| Browser access | **Tested: both work** |
| Covers our replays | **Tested: yes**, AROME for 29 Oct 2024 and HRRR for 4 Jul 2025 |
| Limits | Model data. A stitched archive is not the same as the forecast a person would have seen hours ahead, so replays must say which one is shown |

**How we use it.** We fetch the replay data once, save it inside the app with its source and date, and show it next to published gauge measurements.

## 4. Open-Meteo Archive API (ERA5 and others)

`https://archive-api.open-meteo.com/v1/archive`. Tested: works, but at 9 to 25 km it showed no contrast between Paiporta and its basin, and the ERA5-Land option returned nothing in our test. **Not used** for replays.

## 5. Open-Meteo Geocoding and Elevation

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=Paiporta&count=5`. **Tested: works.** Used for the search box.
- Elevation: `https://api.open-meteo.com/v1/elevation?latitude=..&longitude=..`, up to 100 points, 90 m data (Documented). Reserved for a better travel estimate later.

## 6. Open-Meteo Flood API

River flow from the GloFAS model, 5 km, daily values (Documented). Too coarse and too slow for ravines and flash floods. **Not used** in version 1.

## 7. Map: MapLibre GL JS and OpenFreeMap

- MapLibre GL JS: open-source map drawing library (BSD-3-Clause, Unverified today).
- OpenFreeMap style: `https://tiles.openfreemap.org/styles/liberty`. No key, no stated limit, donation-funded (Documented). **Tested: works from a browser.**
- Attribution required: OpenFreeMap, OpenMapTiles, OpenStreetMap contributors.

## 8. United States extras (warnings and gauges are in the app since Sat 12 Dec, 5:40 PM PT)

**Tested from the browser on Sai's Mac, 13 Dec 2026 about 01:00 UTC:**

- `https://api.weather.gov/alerts/active?point=lat,lng` answers cross-origin with a list of alerts (`properties.event`, `headline`, `severity`, `areaDesc`, `senderName`, `ends`, `expires`). A point outside the US gets HTTP 400 "out of bounds", so the app does not ask there at all. A Flood Warning for the St Johns River, Florida, was recorded as a test fixture.
- `https://api.water.noaa.gov/nwps/v1/gauges?bbox.xmin=…&bbox.ymin=…&bbox.xmax=…&bbox.ymax=…&srid=EPSG_4326` answers cross-origin: six gauges around Kerrville, each with position, latest level in feet, flow, the service's flood category and the time of the reading.
- `…/gauges/{id}` gives the official flood levels (`flood.categories.action/minor/moderate/major.stage`; -9999 means none is set). Kerrville: 7, 9, 12 and 20 ft.
- `…/gauges/{id}/stageflow/observed` gives about 30 days of 15-minute readings, from which the app works out the change over one and three hours.
- Limits: US only; most small streams have no gauge; a gauge level is a height on that gauge's own scale; readings older than six hours are not shown.

**Archive for "How unusual is this?"** (tested 13 Dec 2026): `https://historical-forecast-api.open-meteo.com/v1/forecast?...&daily=precipitation_sum&start_date=…&end_date=…&models=…` returned 730 days with no gaps for all eight regional models in our list and for the default model. A first request for six points took 2 to 19 seconds (one single-point request took 68 seconds for the Canadian model); repeats are under a second. Open-Meteo counts a long, multi-point request as many calls (about 300 for this one), which is why it runs only on request and is cached for a week.

| Source | Use | Status |
|---|---|---|
| USGS NLDI `https://api.water.usgs.gov/nldi/linked-data/...` | Backup watershed outlines in the US | **Tested: answers browser requests.** US only (Unverified) |
| US National Weather Service `https://api.weather.gov/alerts/active?point=lat,lng` | Official alerts next to our numbers | **In the app.** Do not set a custom User-Agent from the browser |
| NOAA National Water Prediction Service `https://api.water.noaa.gov/nwps/v1/gauges` | Real river levels where gauges exist | **In the app.** Browser access tested |

## 9. Looked at and set aside

| Source | Why not now |
|---|---|
| NASA GPM IMERG satellite rain | Files need registration and server-side decoding; 4-hour delay; strongly underestimates heavy rain at short timescales |
| NOAA MRMS radar rain (US) | The best US measurement, but needs a server to decode. Strong candidate for later |
| RainViewer radar tiles | Images only, last 2 hours, zoom limited, personal and educational use. Possible visual layer later |
| Google Flood Forecasting API | Waitlist and approval needed |
| USGS StreamStats | Old services ended 30 Jan 2026; the replacement warns of empty answers |
| HydroBASINS | Coarse basin pieces that do not end at the pin. A possible offline backup |
| MeteoAlarm (Europe) | Not checked |

## What we still have not verified

- How Open-Meteo counts a 100-point request against its limits.
- The watershed service's real capacity under many users.
- MapLibre's licence text and the backup tile providers' terms.
- Whether any model finer than 9 km covers South Asia, Africa or Latin America in Open-Meteo. This decides how useful the app is where most exposed people live, and must be stated honestly in the app.


## Flow path (in the app since Sat 12 Dec, 6:20 PM PT)

`https://mghydro.com/app/flowpath_api?lat=…&lng=…&precision=high` returns the river line from the nearest stream down to the sea as GeoJSON pieces (8 pieces and 17 KB from near Chiva; 180 KB for the 774 km from the upper Guadalupe to the Gulf, in under a second). The pieces are not in a promised order, so `src/core/route.ts` joins them end to end and cuts the line where it passes the pin's stream point. A point in the ocean gets HTTP 404. Asked once per wettest spot, only when at least 5 mm shows upstream, after a 0.6 second pause so a moving slider does not flood the volunteer-run server. Channel lengths come from a 90 m grid, so they are approximate.
