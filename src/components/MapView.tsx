import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// The map draws in a background worker. Tell the bundler to package that worker and hand us its address.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import { MAP_STYLE_DARK, MAP_STYLE_LIGHT } from '../config.ts';
import { bbox } from '../core/geo.ts';
import type { LngLat, Watershed } from '../types.ts';

/** Rain ramp steps in mm, and their colours (same values as tokens.css). */
export const RAIN_STEPS = [1, 5, 20, 50, 100, 200];
export const RAIN_COLOURS = ['#DCE9F3', '#A9CBE4', '#6FA6D0', '#3A7DB5', '#1F5F99', '#0E3A66'];
/** On a dark map the heaviest rain must be the brightest, so the ramp runs the other way. */
export const RAIN_COLOURS_DARK = ['#1E3A52', '#2B5A82', '#3A7DB5', '#6FA6D0', '#A9CBE4', '#DCE9F3'];
export const rainRamp = (dark: boolean) => (dark ? RAIN_COLOURS_DARK : RAIN_COLOURS);

function rainColour(mm: number, dark: boolean): string {
  let i = 0;
  while (i < RAIN_STEPS.length - 1 && mm >= RAIN_STEPS[i + 1]) i++;
  return rainRamp(dark)[i];
}

interface Props {
  pin: LngLat | null;
  watershed: Watershed | null;
  /** Rain total at each sample point for the window being shown. */
  dots: { at: LngLat; mm: number }[];
  wettestAt: LngLat | null;
  /** The route water takes from the wettest spot to the pin, if known. */
  route?: LngLat[] | null;
  dark: boolean;
  /** Called when the person taps the map. Omit to make the map read-only. */
  onPick?: (at: LngLat) => void;
}

maplibregl.setWorkerUrl(workerUrl);

const empty = { type: 'FeatureCollection' as const, features: [] };

export function MapView({ pin, watershed, dots, wettestAt, route, dark, onPick }: Props) {
  const holder = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const pickRef = useRef(onPick);
  pickRef.current = onPick;
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Create the map once per colour scheme.
  useEffect(() => {
    if (!holder.current) return;
    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container: holder.current,
        style: dark ? MAP_STYLE_DARK : MAP_STYLE_LIGHT,
        center: [12, 22],
        zoom: 0.9,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
      });
    } catch {
      setFailed(true);
      return;
    }
    mapRef.current = map;
    map.touchZoomRotate.disableRotation();
    const water = dark ? '#6DB3EA' : '#1F5F99';
    map.on('load', () => {
      map.addSource('basin', { type: 'geojson', data: empty });
      map.addSource('dots', { type: 'geojson', data: empty });
      map.addSource('wettest', { type: 'geojson', data: empty });
      map.addSource('route', { type: 'geojson', data: empty });
      map.addLayer({ id: 'basin-fill', type: 'fill', source: 'basin', paint: { 'fill-color': water, 'fill-opacity': 0.08 } });
      map.addLayer({ id: 'basin-line', type: 'line', source: 'basin', paint: { 'line-color': water, 'line-width': 2 } });
      map.addLayer({
        id: 'dots',
        type: 'circle',
        source: 'dots',
        paint: {
          'circle-color': ['get', 'colour'],
          'circle-radius': ['get', 'radius'],
          'circle-opacity': 0.9,
          'circle-stroke-color': dark ? '#0D1418' : '#FFFFFF',
          'circle-stroke-width': 1,
        },
      });
      // The route is drawn over the dots: a pale band first, then a dark dashed line, so it reads on any background.
      map.addLayer({
        id: 'route-band',
        type: 'line',
        source: 'route',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': dark ? '#0D1418' : '#FFFFFF', 'line-width': 6, 'line-opacity': 0.85 },
      });
      map.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        layout: { 'line-join': 'round' },
        paint: { 'line-color': dark ? '#F5F2EA' : '#16222B', 'line-width': 2.5, 'line-dasharray': [2, 1.5] },
      });
      map.addLayer({
        id: 'wettest',
        type: 'circle',
        source: 'wettest',
        paint: { 'circle-radius': 13, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': water, 'circle-stroke-width': 2.5 },
      });
      setReady(true);
    });
    map.on('click', (e) => pickRef.current?.([e.lngLat.lng, e.lngLat.lat]));
    // If the base map fails to load we still want the app to work.
    map.on('error', () => undefined);
    return () => {
      setReady(false);
      markerRef.current = null;
      mapRef.current = null;
      map.remove();
    };
  }, [dark]);

  // Outline.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const source = map.getSource('basin') as maplibregl.GeoJSONSource | undefined;
    if (!source) return;
    if (!watershed) {
      source.setData(empty);
      return;
    }
    source.setData({
      type: 'Feature',
      properties: {},
      geometry: { type: 'MultiPolygon', coordinates: watershed.rings.map((ring) => [ring]) },
    });
    const [w, s, e, n] = bbox(watershed.rings);
    const wide = window.innerWidth >= 760;
    map.fitBounds([[w, s], [e, n]], {
      padding: wide ? { top: 90, bottom: 40, left: 450, right: 40 } : { top: 90, bottom: Math.min(window.innerHeight * 0.46, 340) + 20, left: 30, right: 30 },
      maxZoom: 14,
      duration: 800,
    });
  }, [watershed, ready]);

  // Rain dots and the wettest ring.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    (map.getSource('dots') as maplibregl.GeoJSONSource | undefined)?.setData({
      type: 'FeatureCollection',
      features: dots
        .filter((d) => d.mm >= RAIN_STEPS[0])
        .map((d) => ({
          type: 'Feature' as const,
          properties: { colour: rainColour(d.mm, dark), radius: 4 + Math.min(5, Math.sqrt(d.mm) / 3) },
          geometry: { type: 'Point' as const, coordinates: d.at },
        })),
    });
    (map.getSource('wettest') as maplibregl.GeoJSONSource | undefined)?.setData(
      wettestAt ? { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: wettestAt } } : empty,
    );
  }, [dots, wettestAt, ready, dark]);

  // The water's route from the wettest spot to the pin.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    (map.getSource('route') as maplibregl.GeoJSONSource | undefined)?.setData(
      route && route.length > 1 ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: route } } : empty,
    );
  }, [route, ready]);

  // Pin.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!pin) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }
    if (!markerRef.current) {
      const el = document.createElement('div');
      el.className = 'pin-marker';
      el.setAttribute('aria-label', 'Your pin');
      markerRef.current = new maplibregl.Marker({ element: el }).setLngLat(pin).addTo(map);
    } else {
      markerRef.current.setLngLat(pin);
    }
    if (!watershed) map.easeTo({ center: pin, zoom: Math.max(map.getZoom(), 9), duration: 600 });
  }, [pin, watershed, ready]);

  return (
    <>
      <div ref={holder} className="map" data-testid="map" />
      {failed && <div className="map-fallback">The map could not start on this device. Replays and numbers still work.</div>}
    </>
  );
}
