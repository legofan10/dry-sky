import type { ModelInfo } from './types.ts';

/** Every outside address the app talks to, in one place. No keys are needed. */
export const WATERSHED_API = 'https://mghydro.com/app/watershed_api';
export const FORECAST_API = 'https://api.open-meteo.com/v1/forecast';
export const GEOCODING_API = 'https://geocoding-api.open-meteo.com/v1/search';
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
