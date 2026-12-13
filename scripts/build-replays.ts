/**
 * Builds the replay files in src/data/replays/ from real archived data.
 *
 * Run with:  npm run replays
 *
 * For each event it asks the same two services the live app uses:
 *   1. Global Watersheds API (mghydro.com) for the outline that drains to the pin.
 *   2. Open-Meteo Historical Forecast API for hourly rain at the pin and at
 *      sample points inside the outline, from a named weather model.
 * Nothing in the output is invented. Measured facts and event times are
 * typed in below with their sources, and are shown beside the model numbers.
 */
import { writeFileSync } from 'node:fs';
import { MIN_SPACING_KM, TARGET_SAMPLES, WATERSHED_API } from '../src/config.ts';
import { sampleGrid } from '../src/core/geo.ts';
import { summarise } from '../src/core/basin.ts';
import { parseRain } from '../src/services/rainfall.ts';
import { parseWatershed } from '../src/services/watershed.ts';
import type { LngLat, ModelInfo, Replay, ReplayMarker } from '../src/types.ts';

const HISTORICAL_API = 'https://historical-forecast-api.open-meteo.com/v1/forecast';

/** Local clock time to UTC seconds, given the place's offset from UTC in hours. */
const at = (isoLocal: string, offsetHours: number) => Date.parse(`${isoLocal}:00Z`) / 1000 - offsetHours * 3600;

interface EventSpec {
  id: string;
  title: string;
  place: string;
  dateLabel: string;
  pin: LngLat;
  pinName: string;
  startDate: string;
  endDate: string;
  model: ModelInfo;
  /** Local time the slider starts at. */
  startAt: string;
  offsetHours: number;
  markers: [string, string, string][];
  measured: Replay['measured'];
}

const MALDITA = 'Maldita.es timeline, 8 Nov 2024';
const NWS = 'US National Weather Service, Austin/San Antonio, July 2025 report';
const KSAT = 'KSAT timeline, 3 Aug 2025';
const NWS_URL = 'https://www.weather.gov/media/ewx/Hydro/MonthlyReports/E-5%20EWX%202025-07.pdf';

const texasMeasured: Replay['measured'] = [
  {
    text: 'The model puts its wettest point in a different part of the basin from where the heaviest rain was reported, which was upstream around Hunt and Ingram, west of Kerrville (4 to 10 inches by about 4 am). Models often place a storm in the wrong spot. The total over the basin is more trustworthy than the exact location.',
    source: 'Wikipedia, "July 2025 Central Texas floods" (a secondary source)',
    url: 'https://en.wikipedia.org/wiki/July_2025_Central_Texas_floods',
  },
  {
    text: 'The Guadalupe River at Hunt, upstream, crested at a record 37.52 ft at 5:10 am. The gauge was destroyed.',
    source: NWS,
    url: NWS_URL,
  },
  {
    text: 'Heavy rain fell on the camps near Hunt themselves. The "rain upstream, not here" pattern applies to the towns downstream.',
    source: KSAT,
    url: 'https://www.ksat.com/news/local/2025/08/03/flood-timeline-alerts-emergency-response-and-pivotal-moments-in-july-4-tragedy-in-the-hill-country',
  },
];

const EVENTS: EventSpec[] = [
  {
    id: 'valencia-2024',
    title: 'Valencia, Spain',
    place: 'Paiporta, on the Rambla del Poyo',
    dateLabel: '29 October 2024',
    pin: [-0.415, 39.43],
    pinName: 'Paiporta',
    startDate: '2024-10-29',
    endDate: '2024-10-29',
    model: { id: 'meteofrance_arome_france', label: 'AROME France', gridKm: 2.5 },
    startAt: '2024-10-29T17:00',
    offsetHours: 1,
    markers: [
      ['2024-10-29T17:25', 'Upstream river gauge passes 150 m³/s and keeps rising', MALDITA],
      ['2024-10-29T18:55', 'Water in the streets of Paiporta. Upstream gauge destroyed at 2,283 m³/s', MALDITA],
      ['2024-10-29T19:03', 'Observers post: "It is not raining in Paiporta but the water is reaching them from further up"', MALDITA],
      ['2024-10-29T20:11', 'Phone alert (ES-Alert) is sent', MALDITA],
    ],
    measured: [
      {
        text: 'Rain gauges upstream measured 771.8 mm at Turís in 14 hours and 605.8 mm at Chiva. The model numbers shown here are far lower than what really fell.',
        source: 'Beneyto and others, Universitat Politècnica de València, 2025',
        url: 'https://gimha.upv.es/wp-content/uploads/cong-resum-Beneyto-et.-al.-JIA2025_v2.pdf',
      },
      {
        text: 'No rain measurement for Paiporta itself was found. Observers there reported no rain at 19:03.',
        source: MALDITA,
        url: 'https://maldita.es/clima/20241108/cronologia-avisos-rio-magro-rambla-poyo/',
      },
    ],
  },
  {
    id: 'texas-2025-kerrville',
    title: 'Guadalupe River, Texas',
    place: 'Kerrville, downstream of Hunt',
    dateLabel: '4 July 2025',
    pin: [-99.1635, 30.0525],
    pinName: 'Kerrville',
    startDate: '2025-07-03',
    endDate: '2025-07-04',
    model: { id: 'ncep_hrrr_conus', label: 'HRRR', gridKm: 3 },
    startAt: '2025-07-04T02:00',
    offsetHours: -5,
    markers: [
      ['2025-07-04T01:14', 'Flash Flood Warning issued', KSAT],
      ['2025-07-04T03:00', 'River at Hunt, upstream, reaches flood stage', NWS],
      ['2025-07-04T04:04', 'Flash Flood Emergency issued', KSAT],
      ['2025-07-04T05:10', 'River at Hunt crests at a record 37.52 ft', NWS],
      ['2025-07-04T05:45', 'River at Kerrville reaches flood stage', NWS],
      ['2025-07-04T06:45', 'River at Kerrville crests at 37.48 ft', NWS],
    ],
    measured: texasMeasured,
  },
  {
    id: 'texas-2025-comfort',
    title: 'Guadalupe River, Texas',
    place: 'Comfort, further downstream',
    dateLabel: '4 July 2025',
    pin: [-98.8927, 29.9694],
    pinName: 'Comfort',
    startDate: '2025-07-03',
    endDate: '2025-07-04',
    model: { id: 'ncep_hrrr_conus', label: 'HRRR', gridKm: 3 },
    startAt: '2025-07-04T02:00',
    offsetHours: -5,
    markers: [
      ['2025-07-04T01:14', 'Flash Flood Warning issued upstream', KSAT],
      ['2025-07-04T05:10', 'River at Hunt, far upstream, crests at a record 37.52 ft', NWS],
      ['2025-07-04T06:45', 'River at Kerrville, upstream, crests at 37.48 ft', NWS],
      ['2025-07-04T09:20', 'River at Comfort reaches flood stage', NWS],
      ['2025-07-04T11:00', 'River at Comfort crests at 35.64 ft', NWS],
    ],
    measured: texasMeasured,
  },
];

async function getJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} for ${url.slice(0, 120)}`);
  return response.json();
}

for (const event of EVENTS) {
  const [lng, lat] = event.pin;
  const watershed = parseWatershed(await getJson(`${WATERSHED_API}?lat=${lat}&lng=${lng}&precision=high`));
  const points = sampleGrid(watershed.rings, watershed.areaKm2, TARGET_SAMPLES, Math.max(MIN_SPACING_KM, event.model.gridKm ?? 0));
  const all = [event.pin, ...points];
  const url =
    `${HISTORICAL_API}?latitude=${all.map((p) => p[1]).join(',')}&longitude=${all.map((p) => p[0]).join(',')}` +
    `&start_date=${event.startDate}&end_date=${event.endDate}&hourly=precipitation&timeformat=unixtime&timezone=auto&models=${event.model.id}`;
  const series = parseRain(await getJson(url), points, event.model, Date.now());

  const startSeconds = at(event.startAt, event.offsetHours);
  const startIndex = series.time.indexOf(startSeconds);
  if (startIndex < 0) throw new Error(`Start time not found in the data for ${event.id}`);
  // The service reports today's clock offset for the place, not the offset on the event day
  // (daylight saving differs). The timestamps themselves are absolute, so we set the display
  // offset to the one that applied on the day.
  series.utcOffsetSeconds = event.offsetHours * 3600;

  const markers: ReplayMarker[] = event.markers.map(([time, label, source]) => ({ t: at(time, event.offsetHours), label, source }));
  const replay: Replay = {
    id: event.id,
    title: event.title,
    place: event.place,
    dateLabel: event.dateLabel,
    pin: event.pin,
    pinName: event.pinName,
    watershed,
    series,
    startIndex,
    markers,
    measured: event.measured,
    dataNote:
      `Archived weather-model data (${event.model.label}, about ${event.model.gridKm} km grid) from Open-Meteo's Historical Forecast API. ` +
      'It is close to what the model knew at the time. It is not measured rain, and it is not a forecast issued hours ahead.',
    generatedAt: new Date().toISOString(),
  };
  writeFileSync(new URL(`../src/data/replays/${event.id}.json`, import.meta.url), JSON.stringify(replay));

  const s = summarise(series, event.pin, 0, startIndex + 1);
  console.log(
    `${event.id}: basin ${watershed.areaKm2} km², ${points.length} sample points, by ${event.startAt}: ` +
      `pin ${s.pinMm.toFixed(1)} mm, basin average ${s.basinAvgMm.toFixed(1)} mm, wettest ${s.wettestMm.toFixed(1)} mm ` +
      `(${s.wettestDistanceKm?.toFixed(1)} km ${s.wettestDirection})`,
  );
}
