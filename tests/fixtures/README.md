# Test fixtures

These are real answers recorded from the live services on 13 Dec 2026 (UTC). Nothing here is invented.

| File | Request |
|---|---|
| `watershed-paiporta.json` | `https://mghydro.com/app/watershed_api?lat=39.43&lng=-0.415&precision=high` |
| `rain-3-locations.json` | Open-Meteo forecast, three locations, model `meteofrance_arome_france_hd`, 3 past and 3 forecast hours |
| `probe-texas.json` | Open-Meteo forecast at 30.05, -99.16 asking for four models |
| `probe-delhi.json` | The same probe at 28.6, 77.2, where no regional model applies |
| `geocode-paiporta.json` | `https://geocoding-api.open-meteo.com/v1/search?name=Paiporta&count=2&language=en` |
| `flowpath-chiva.json` | `https://mghydro.com/app/flowpath_api?lat=39.47&lng=-0.72&precision=high`: the route water takes from near Chiva to the sea, passing Paiporta |
| `history-daily-3-points.json` | Open-Meteo Historical Forecast, `daily=precipitation_sum`, three points in the Paiporta basin, 1 Oct to 30 Nov 2024, model `meteofrance_arome_france` |
| `nws-alerts-point.json` | `https://api.weather.gov/alerts/active?point=28.982,-81.402` (a Flood Warning on the St Johns River, Florida). The long `description`, `instruction`, `geocode` and `parameters` fields were removed |
| `nws-alerts-outside.json` | The same service asked about `point=39.43,-0.415` (Spain): its HTTP 400 answer |
| `nwps-gauges-bbox.json` | `https://api.water.noaa.gov/nwps/v1/gauges?bbox.xmin=-99.4&bbox.ymin=29.9&bbox.xmax=-98.9&bbox.ymax=30.2&srid=EPSG_4326`, keeping `lid`, `name`, position and `status` for each of the six gauges |
| `nwps-gauge-KRRT2.json`, `nwps-gauge-HNFT2.json` | `https://api.water.noaa.gov/nwps/v1/gauges/{id}`, keeping name, position, status and flood levels |
| `nwps-stageflow-HNFT2.json` | `https://api.water.noaa.gov/nwps/v1/gauges/HNFT2/stageflow/observed`, the last 20 of 2,872 readings, without `generatedTime` |

The US government answers were recorded through a browser, because the test machine cannot reach those two services. Fields the app does not read were removed to keep the files small; no value was changed.
