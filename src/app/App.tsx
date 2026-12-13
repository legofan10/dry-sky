import { useCallback, useEffect, useRef, useState } from 'react';
import { CloseIcon, LocateIcon, Mark, MenuIcon, SearchIcon } from '../components/Icons.tsx';
import { Intro } from '../components/Intro.tsx';
import { LEVEL_NAME } from '../core/level.ts';
import { watchText } from '../core/watch.ts';
import { round } from '../core/geo.ts';
import { defaultUnits, type UnitSystem } from '../core/units.ts';
import { REPLAYS } from '../data/replays/index.ts';
import { HowPage } from '../screens/HowPage.tsx';
import { LiveScreen } from '../screens/LiveScreen.tsx';
import { ReplayScreen } from '../screens/ReplayScreen.tsx';
import { searchPlaces, type Place } from '../services/geocode.ts';
import {
  clearAll, loadSaved, loadSeenIntro, loadTheme, loadUnits, loadUseLocation, storeSaved, storeSeenIntro, storeTheme, storeUnits, storeUseLocation,
  type SavedPlace, type Theme,
} from '../storage/local.ts';
import type { LngLat } from '../types.ts';
import { useWatch } from './useWatch.ts';

type Route = { name: 'live'; pin: LngLat | null } | { name: 'replay'; id: string } | { name: 'how' };

/** The address after the # decides what is on screen, so links can be shared and Back works. */
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '');
  if (path === 'how') return { name: 'how' };
  const replay = path.match(/^replay\/([\w-]+)$/);
  if (replay) return { name: 'replay', id: replay[1] };
  const pin = path.match(/^pin\/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/);
  if (pin) {
    const lat = Number(pin[1]);
    const lng = Number(pin[2]);
    if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { name: 'live', pin: [lng, lat] };
  }
  return { name: 'live', pin: null };
}

/** True for the start screen: the map with no pin on it. */
const atStart = (route: Route) => route.name === 'live' && !route.pin;
const pinHash = (at: LngLat) => `#/pin/${round(at[1], 4)},${round(at[0], 4)}`;
const samePlace = (a: LngLat, b: LngLat) => Math.abs(a[0] - b[0]) < 0.0002 && Math.abs(a[1] - b[1]) < 0.0002;

export function App() {
  const [route, setRoute] = useState<Route>(() => parseRoute(location.hash));
  const [units, setUnits] = useState<UnitSystem>(() => loadUnits() ?? defaultUnits(navigator.language));
  const [deviceDark, setDeviceDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const dark = theme === 'auto' ? deviceDark : theme === 'dark';
  const [saved, setSaved] = useState<SavedPlace[]>(loadSaved);
  // The intro shows on a first visit to the start screen. A shared link to a pin or a replay opens straight away.
  const [intro, setIntro] = useState(() => !loadSeenIntro() && atStart(parseRoute(location.hash)));
  const [useLocation, setUseLocation] = useState(loadUseLocation);
  const [here, setHere] = useState<LngLat | null>(null);
  const [panel, setPanel] = useState<null | 'menu' | 'search'>(null);
  const [notice, setNotice] = useState('');
  const [query, setQuery] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [searching, setSearching] = useState(false);
  const names = useRef(new Map<string, string>());

  useEffect(() => {
    const onHash = () => {
      setRoute(parseRoute(location.hash));
      setPanel(null);
    };
    addEventListener('hashchange', onHash);
    const scheme = matchMedia('(prefers-color-scheme: dark)');
    const onScheme = () => setDeviceDark(scheme.matches);
    scheme.addEventListener('change', onScheme);
    return () => {
      removeEventListener('hashchange', onHash);
      scheme.removeEventListener('change', onScheme);
    };
  }, []);

  // Search as the person types, after a short pause.
  useEffect(() => {
    if (panel !== 'search' || query.trim().length < 2) {
      setPlaces([]);
      return;
    }
    const abort = new AbortController();
    setSearching(true);
    const timer = setTimeout(async () => {
      const found = await searchPlaces(query, abort.signal);
      if (!abort.signal.aborted) {
        setPlaces(found);
        setSearching(false);
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query, panel]);

  const go = (hash: string) => {
    location.hash = hash;
  };
  const dropPin = useCallback((at: LngLat, name?: string) => {
    if (name) names.current.set(pinHash(at), name);
    setNotice('');
    location.hash = pinHash(at);
  }, []);

  // Light, dark, or whatever the device is set to.
  useEffect(() => {
    if (theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);

  /**
   * Ask the device where it is. Rounded to about 100 m: that is plenty for a watershed,
   * keeps the cached outline reusable, and sends no more precision than needed.
   * `open` shows the result for that spot straight away; `quiet` skips the messages.
   */
  const locate = useCallback((open: boolean, quiet = false) => {
    if (!navigator.geolocation) {
      if (!quiet) setNotice('This browser cannot share its location. Tap the map instead.');
      return;
    }
    if (!quiet) setNotice('Asking your device where you are…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const at: LngLat = [round(pos.coords.longitude, 3), round(pos.coords.latitude, 3)];
        setHere(at);
        setUseLocation(true);
        storeUseLocation(true);
        setNotice('');
        if (open) dropPin(at, 'My location');
        else names.current.set(pinHash(at), 'My location');
      },
      () => {
        if (!quiet) setNotice('No problem. Tap the map or search for a place instead.');
      },
      { timeout: 10000, maximumAge: 60000 },
    );
  }, [dropPin]);

  // If the person turned location on before, use it each time the app opens. On the start screen, show that spot.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const first = parseRoute(location.hash);
    if (loadUseLocation() && !intro) locate(atStart(first), true);
  }, [locate, intro]);

  // The places we keep an eye on: where the person is, then the places they chose.
  const watched: SavedPlace[] = [
    ...(here ? [{ name: 'My location', at: here }] : []),
    ...saved.filter((p) => !here || !samePlace(p.at, here)),
  ];
  const watch = useWatch(watched);

  const closeIntro = () => {
    storeSeenIntro();
    setIntro(false);
  };
  const changeTheme = (next: Theme) => {
    setTheme(next);
    storeTheme(next);
  };

  const livePin = route.name === 'live' ? route.pin : null;
  const isSaved = !!livePin && saved.some((p) => samePlace(p.at, livePin));
  const toggleSave = () => {
    if (!livePin) return;
    const next = isSaved
      ? saved.filter((p) => !samePlace(p.at, livePin))
      : [...saved, { name: names.current.get(pinHash(livePin)) ?? `Pin ${livePin[1].toFixed(3)}, ${livePin[0].toFixed(3)}`, at: livePin }];
    setSaved(next);
    storeSaved(next);
  };
  const changeUnits = (next: UnitSystem) => {
    setUnits(next);
    storeUnits(next);
  };

  return (
    <div className="app">
      {route.name === 'replay' ? (
        <ReplayScreen id={route.id} units={units} dark={dark} onOpen={(id) => go(`#/replay/${id}`)} onLive={() => go('#/')} />
      ) : (
        <LiveScreen
          pin={livePin}
          units={units}
          dark={dark}
          isSaved={isSaved}
          watch={watch}
          usingLocation={useLocation && !!here}
          onLocate={() => locate(true)}
          onSearch={() => setPanel('search')}
          onHome={() => go('#/')}
          onPin={dropPin}
          onToggleSave={toggleSave}
          onReplay={(id) => go(`#/replay/${id}`)}
          onHow={() => go('#/how')}
        />
      )}

      <header className="topbar">
        <a className="brand" href="#/" aria-label="Dry Sky, back to the start">
          <Mark />
          <span>Dry Sky</span>
        </a>
        <span className="spacer" />
        {route.name === 'live' && (
          <button className="icon-btn" onClick={() => locate(true)} aria-label="Use my location"><LocateIcon /></button>
        )}
        <button className="icon-btn" onClick={() => setPanel(panel === 'search' ? null : 'search')} aria-label="Search for a place"><SearchIcon /></button>
        <button className="icon-btn" onClick={() => setPanel(panel === 'menu' ? null : 'menu')} aria-label="Menu" aria-expanded={panel === 'menu'}><MenuIcon /></button>
      </header>

      {notice && route.name === 'live' && !panel && (
        <div className="panel" role="status">
          <div className="row" style={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
            <span>{notice}</span>
            <button className="icon-btn" onClick={() => setNotice('')} aria-label="Dismiss"><CloseIcon /></button>
          </div>
        </div>
      )}

      {watch.news.length > 0 && !notice && !panel && !intro && route.name !== 'how' && (
        <div className="news" role="alert" data-testid="news">
          {watch.news.map((row) => (
            <button
              key={`${row.place.at[0]},${row.place.at[1]}`}
              className="go"
              onClick={() => {
                watch.clearNews();
                dropPin(row.place.at, row.place.name);
              }}
            >
              <strong>{row.place.name}: {LEVEL_NAME[row.result!.level]}.</strong> {watchText(row.result!.headline)}. Tap to look.
            </button>
          ))}
          <button className="link" onClick={watch.clearNews}>Dismiss</button>
        </div>
      )}

      {panel === 'search' && (
        <div className="panel" role="dialog" aria-label="Search for a place">
          <input
            className="search-input"
            type="search"
            placeholder="Town, village or river"
            aria-label="Place name"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <ul className="list" style={{ marginTop: 8 }}>
            {places.map((p) => (
              <li key={`${p.at[0]},${p.at[1]}`}>
                <button
                  className="item"
                  onClick={() => {
                    setPanel(null);
                    setQuery('');
                    dropPin(p.at, p.name);
                  }}
                >
                  {p.name}
                  <small>{p.detail}</small>
                </button>
              </li>
            ))}
          </ul>
          {query.trim().length >= 2 && !searching && places.length === 0 && <p className="caption">No place found. Check the spelling, or tap the map.</p>}
          <p className="caption" style={{ marginTop: 8 }}>A town name puts the pin at the town centre. For a stream or valley, move the pin onto it by tapping the map.</p>
        </div>
      )}

      {panel === 'menu' && (
        <nav className="panel" aria-label="Menu">
          <h2>Replays of real events</h2>
          <ul className="list">
            {REPLAYS.map((r) => (
              <li key={r.id}>
                <button className="item" onClick={() => go(`#/replay/${r.id}`)}>
                  {r.pinName}, {r.title}
                  <small>{r.dateLabel}</small>
                </button>
              </li>
            ))}
          </ul>

          <h2>Watch list</h2>
          {saved.length === 0 ? (
            <p className="caption">None yet. Drop a pin, pull the panel up and choose "Watch this place". Watched places are re-checked each time you open Dry Sky.</p>
          ) : (
            <ul className="list">
              {saved.map((p) => (
                <li key={pinHash(p.at)}>
                  <button className="item" onClick={() => dropPin(p.at, p.name)}>{p.name}</button>
                  <button
                    className="icon-btn"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => {
                      const next = saved.filter((s) => s !== p);
                      setSaved(next);
                      storeSaved(next);
                    }}
                  >
                    <CloseIcon />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <h2>My location</h2>
          <div className="tabs" role="tablist" aria-label="Use my location when Dry Sky opens">
            <button role="tab" className="tab" aria-selected={useLocation} onClick={() => { setPanel(null); locate(true); }}>Use it when Dry Sky opens</button>
            <button
              role="tab"
              className="tab"
              aria-selected={!useLocation}
              onClick={() => {
                setUseLocation(false);
                storeUseLocation(false);
                setHere(null);
              }}
            >
              Off
            </button>
          </div>

          <h2>Units</h2>
          <div className="tabs" role="tablist" aria-label="Units">
            <button role="tab" className="tab" aria-selected={units === 'metric'} onClick={() => changeUnits('metric')}>mm and km</button>
            <button role="tab" className="tab" aria-selected={units === 'imperial'} onClick={() => changeUnits('imperial')}>inches and miles</button>
          </div>

          <h2>Appearance</h2>
          <div className="tabs" role="tablist" aria-label="Appearance">
            <button role="tab" className="tab" aria-selected={theme === 'auto'} onClick={() => changeTheme('auto')}>Match device</button>
            <button role="tab" className="tab" aria-selected={theme === 'light'} onClick={() => changeTheme('light')}>Light</button>
            <button role="tab" className="tab" aria-selected={theme === 'dark'} onClick={() => changeTheme('dark')}>Dark</button>
          </div>

          <h2>About</h2>
          <ul className="list">
            <li><button className="item" onClick={() => { setPanel(null); setIntro(true); }}>What is Dry Sky? A one-minute intro</button></li>
            <li><button className="item" onClick={() => go('#/how')}>How this works, data and limits</button></li>
            <li>
              <button
                className="item"
                onClick={() => {
                  clearAll();
                  setSaved([]);
                  setUseLocation(false);
                  setHere(null);
                  setTheme('auto');
                  setPanel(null);
                }}
              >
                Erase everything saved on this device
                <small>Watch list, settings, and cached outlines and archives</small>
              </button>
            </li>
          </ul>
        </nav>
      )}

      {intro && (
        <Intro
          onLocation={() => {
            closeIntro();
            locate(true);
          }}
          onExample={() => {
            closeIntro();
            go('#/replay/valencia-2024');
          }}
          onClose={closeIntro}
        />
      )}

      {route.name === 'how' && <HowPage onBack={() => (history.length > 1 ? history.back() : go('#/'))} />}
    </div>
  );
}
