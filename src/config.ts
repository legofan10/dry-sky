import type { ModelInfo } from './types.ts';

/** Every outside address the app talks to, in one place. No keys are needed. */
export const WATERSHED_API = 'https://mghydro.com/app/watershed_api';
/** The route water takes downhill from a point. Same service and terrain data as the outline. */
export const FLOWPATH_API = 'https://mghydro.com/app/flowpath_api';
export const FORECAST_API = 'https://api.open-meteo.com/v1/forecast';
export const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';
/** Archive of past model runs, for "How unusual is this?". Same provider as the live rain. */
export const HISTORY_API = 'https://historical-forecast-api.open-meteo.com/v1/forecast';
/** Official alerts from the US National Weather Service. United States only. */
export const ALERTS_API = 'https://api.weather.gov/alerts/active';
/** Measured river levels from the US National Water Prediction Service. United States only. */
export const GAUGES_API = 'https://api.water.noaa.gov/nwps/v1/gauges';
export const MAP_STYLE_LIGHT = 'https://tiles.openfreemap.org/styles/positron';
export const MAP_STYLE_DARK = 'https://tiles.openfreemap.org/styles/dark';

/**
 * Regional weather models, finest first. We ask the service which of these
 * cover the pin and use the first that does. Grid sizes are approximate and
 * come from the Open-Meteo documentation.
 */
export const FINE_MODELS: ModelInfo[] = [
  { id: 'meteofrance_arome_france_hd', label: 'AROME France HD', gridKm: 1.5 },
  { id: 'icon_d2', label: 'ICON-D2', gridKm: 2 },
  { id: 'ukmo_uk_deterministic_2km', label: 'UK Met Office UKV', gridKm: 2 },
  { id: 'metno_nordic', label: 'MET Nordic', gridKm: 1 },
  { id: 'meteofrance_arome_france', label: 'AROME France', gridKm: 2.5 },
  { id: 'gem_hrdps_continental', label: 'HRDPS Canada', gridKm: 2.5 },
  { id: 'ncep_hrrr_conus', label: 'HRRR', gridKm: 3 },
  { id: 'jma_msm', label: 'JMA MSM', gridKm: 5 },
];

export const BEST_MATCH: ModelInfo = { id: 'best_match', label: 'Best available model', gridKm: null };

/** How many hours back and forward we ask for. */
export const PAST_HOURS = 24;
export const FORECAST_HOURS = 24;

/** Rain data is reused for this long before asking again. */
export const RAIN_CACHE_MS = 10 * 60 * 1000;

/** About how many sample points we place inside a watershed. */
export const TARGET_SAMPLES = 70;
/** Never space samples closer than this; finer than the weather grid is pointless. */
export const MIN_SPACING_KM = 1.5;

/** Outline warnings. */
export const TINY_BASIN_KM2 = 2;
export const HUGE_BASIN_KM2 = 50_000;

/**
 * Wording triggers. These decide which sentence is shown. They are NOT a risk
 * score, they are provisional, and they are printed on the "How this works" page.
 */
export const WORDING = {
  littleMm: 5,
  upstreamMinAvgMm: 10,
  upstreamRatio: 3,
  hotspotMinMm: 50,
  hotspotRatio: 5,
};

/** "How unusual is this?": how many days of archive we ask for, at how many points, and how long we keep it. */
export const HISTORY_DAYS = 730;
export const HISTORY_POINTS = 6;
export const HISTORY_CACHE_MS = 7 * 24 * 60 * 60 * 1000;

/** River gauges: how many to show, how near a gauge outside the basin must be, how old a reading may be. */
export const GAUGE_MAX = 3;
export const GAUGE_NEAR_KM = 10;
export const GAUGE_STALE_MS = 6 * 60 * 60 * 1000;

/** Watch list: how many places are re-checked, and how often while the app stays open. */
export const WATCH_MAX = 5;
export const WATCH_EVERY_MS = 30 * 60 * 1000;

/** A traced route counts as "the route to the pin" only if it passes this close to the pin's stream point. */
export const ROUTE_TOLERANCE_KM = 1.5;
/**
 * How fast the July 2025 Guadalupe flood wave moved between river gauges, in km per hour, rounded.
 * Measured: US National Weather Service crest and flood-stage times, divided into the channel
 * distances this app traces (see docs/RESEARCH.md). Shown for scale only, never as an arrival time.
 */
export const WAVE_PACE_KMH: [number, number] = [7, 12];
/** The same pace in miles per hour (6.6 to 11.5 km/h is 4.1 to 7.1 mph). */
export const WAVE_PACE_MPH: [number, number] = [4, 7];

/**
 * Triggers for the three-step "how seriously to take this" label, in mm at the wettest point.
 * They are borrowed from Spain's weather agency (AEMET): for 12 hours of rain in most of the
 * country it issues an orange warning at 80 mm and a red one at 120 mm. They are provisional,
 * we apply them to windows of 6 to 24 hours, and the right numbers differ between climates.
 */
export const LEVEL = { heavyMm: 80, seriousMm: 120 };
