import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { chooseModel, missingShare, parseRain } from '../../src/services/rainfall.ts';
import { parseWatershed, ServiceError } from '../../src/services/watershed.ts';
import { parsePlaces } from '../../src/services/geocode.ts';
import { pointInRings } from '../../src/core/geo.ts';
import { BEST_MATCH } from '../../src/config.ts';

const fixture = (name: string) => JSON.parse(readFileSync(new URL(`../fixtures/${name}`, import.meta.url), 'utf8'));

describe('watershed answers (recorded from the real service)', () => {
  const ws = parseWatershed(fixture('watershed-paiporta.json'));
  it('reads the Paiporta outline', () => {
    expect(ws.rings.length).toBe(1);
    expect(ws.rings[0].length).toBeGreaterThan(100);
    expect(ws.areaKm2).toBe(413);
    expect(ws.outlet[0]).toBeCloseTo(-0.415, 2);
    expect(ws.outlet[1]).toBeCloseTo(39.43, 2);
  });
  it('contains a point upstream near Chiva and not one out at sea', () => {
    expect(pointInRings([-0.7, 39.47], ws.rings)).toBe(true);
    expect(pointInRings([-0.2, 39.43], ws.rings)).toBe(false);
  });
  it('reads areas written with thousands separators', () => {
    const json = { features: [{ geometry: { type: 'Polygon', coordinates: [[[0, 0], [1, 0], [1, 1], [0, 0]]] }, properties: { area_km2: '1,260', outlet_lat: 1, outlet_lng: 2 } }] };
    expect(parseWatershed(json).areaKm2).toBe(1260);
  });
  it('reads outlines made of several pieces', () => {
    const ring = [[0, 0], [1, 0], [1, 1], [0, 0]];
    const json = { features: [{ geometry: { type: 'MultiPolygon', coordinates: [[ring], [ring]] }, properties: {} }] };
    expect(parseWatershed(json).rings.length).toBe(2);
  });
  it('rejects answers with no outline', () => {
    expect(() => parseWatershed({ message: 'Sorry' })).toThrow(ServiceError);
    expect(() => parseWatershed({ features: [] })).toThrow(ServiceError);
  });
});

describe('rainfall answers (recorded from the real service)', () => {
  it('picks the finest model that covers the place', () => {
    expect(chooseModel(fixture('probe-texas.json')).id).toBe('ncep_hrrr_conus');
  });
  it('falls back to the default model where no regional model applies', () => {
    expect(chooseModel(fixture('probe-delhi.json')).id).toBe(BEST_MATCH.id);
    expect(chooseModel({}).id).toBe(BEST_MATCH.id);
  });
  it('reads pin and sample points from a multi-location answer', () => {
    const series = parseRain(fixture('rain-3-locations.json'), [[-0.72, 39.47], [-0.6, 39.45]], BEST_MATCH, 1);
    expect(series.time.length).toBe(6);
    expect(series.pin.length).toBe(6);
    expect(series.points.length).toBe(2);
    expect(series.utcOffsetSeconds).toBe(3600);
    expect(missingShare(series)).toBe(0);
  });
  it('rejects an answer with the wrong number of locations', () => {
    expect(() => parseRain(fixture('rain-3-locations.json'), [[0, 0]], BEST_MATCH, 1)).toThrow(ServiceError);
  });
});

describe('place search answers (recorded from the real service)', () => {
  it('reads places', () => {
    const places = parsePlaces(fixture('geocode-paiporta.json'));
    expect(places[0].name).toBe('Paiporta');
    expect(places[0].at[1]).toBeCloseTo(39.43, 1);
  });
  it('returns nothing for an empty answer', () => {
    expect(parsePlaces({})).toEqual([]);
  });
});
