/** A position as [longitude, latitude], the order GeoJSON uses. */
export type LngLat = [number, number];

/** The land that drains to a pin. */
export interface Watershed {
  /** Outer rings of every polygon in the outline. Usually just one. */
  rings: LngLat[][];
  areaKm2: number;
  /** Where the service snapped the pin onto a stream. */
  outlet: LngLat;
}

/** Which weather model the rain numbers came from. */
export interface ModelInfo {
  id: string;
  label: string;
  /** Approximate grid spacing in km. null when the service picks the model itself. */
  gridKm: number | null;
}

/** Hourly rain at the pin and at sample points inside the watershed. */
export interface RainSeries {
  /** Start of each hour, in seconds since 1970 (UTC). */
  time: number[];
  /** Seconds to add to UTC to get local clock time at the pin. */
  utcOffsetSeconds: number;
  /** mm of rain in each hour at the pin. null means the service had no value. */
  pin: (number | null)[];
  points: { at: LngLat; mm: (number | null)[] }[];
  model: ModelInfo;
  /** When we fetched it, ms since 1970. */
  fetchedAt: number;
}

/** The three numbers, for one time window. */
export interface Summary {
  hours: number;
  pinMm: number;
  basinAvgMm: number;
  wettestMm: number;
  wettestAt: LngLat | null;
  wettestDistanceKm: number | null;
  wettestDirection: string | null;
  /** Total per sample point in this window, same order as series.points. */
  pointTotals: number[];
}

export type SentenceKind = 'little' | 'upstream' | 'hotspot' | 'similar' | 'nodata';

export interface ReplayMarker {
  /** Seconds since 1970 (UTC). */
  t: number;
  label: string;
  source: string;
}

export interface Replay {
  id: string;
  title: string;
  place: string;
  dateLabel: string;
  pin: LngLat;
  pinName: string;
  watershed: Watershed;
  series: RainSeries;
  /** Index into series.time where the slider starts. */
  startIndex: number;
  markers: ReplayMarker[];
  /** Measured facts shown beside the model numbers. */
  measured: { text: string; source: string; url: string }[];
  /** What kind of data the series is, in plain words. */
  dataNote: string;
  generatedAt: string;
}
