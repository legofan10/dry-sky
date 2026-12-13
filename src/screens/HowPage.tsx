import { BackIcon } from '../components/Icons.tsx';
import { HISTORY_POINTS, LEVEL, WATCH_MAX, WORDING } from '../config.ts';

/** Method, data, limits, test results, credits and privacy, in plain language. */
export function HowPage({ onBack }: { onBack: () => void }) {
  return (
    <div className="overlay">
      <article className="page">
        <button className="icon-btn" onClick={onBack} aria-label="Back to the map"><BackIcon /></button>
        <h1>How Dry Sky works</h1>
        <p>
          Dry Sky shows the rain falling on the land that drains to you. It exists because a flash flood can arrive where it is not raining.
        </p>

        <h2>What a watershed is</h2>
        <p>
          Think of a bathtub. Wherever water lands in the tub, it runs to the drain. A watershed is the tub: all the land whose rain runs downhill
          to one point. You are standing at the drain. A weather app tells you whether water is dripping on the drain. Dry Sky looks at the whole tub.
        </p>

        <h2>How the three numbers are made</h2>
        <ol>
          <li>You drop a pin. We ask the Global Watersheds service for the outline of the land that drains to it.</li>
          <li>We place a grid of sample points inside the outline, about 70 of them, never closer together than 1.5 km.</li>
          <li>We ask Open-Meteo for hourly rain at your pin and at every sample point, from the finest weather model that covers the place.</li>
          <li><strong>At your pin</strong> is the rain at the pin. <strong>Basin average</strong> is the average of the sample points. <strong>Wettest upstream</strong> is the sample point with the most rain, with its straight-line distance and direction from you.</li>
        </ol>
        <p>
          We show the wettest point because an average can hide a storm. In our Texas replay the average over 1,260 km² was 15 mm while one part of the basin had 167 mm.
        </p>

        <h2>How the sentence is chosen</h2>
        <p>There is no risk score. One of four sentences is picked by plain comparisons. The trigger values are provisional.</p>
        <ul>
          <li>If the wettest point had under {WORDING.littleMm} mm: little rain shows in the data.</li>
          <li>If the wettest point had at least {WORDING.hotspotMinMm} mm and at least {WORDING.hotspotRatio} times the basin average: a concentrated storm upstream.</li>
          <li>If the basin average is at least {WORDING.upstreamMinAvgMm} mm and at least {WORDING.upstreamRatio} times the rain at your pin: most of the rain is upstream of you.</li>
          <li>Otherwise: rain here and upstream is similar.</li>
        </ul>

        <h2>How serious is this? The three steps</h2>
        <p>
          People asked for one plain answer: could this be deadly? Nobody can promise that from rain data, in either direction. What Dry Sky can do is say how
          seriously to take what it sees, in three steps, by rules anyone can check.
        </p>
        <ul>
          <li><strong>Take this seriously (step 3):</strong> an official flood warning is in effect, or the wettest point has {LEVEL.seriousMm} mm or more.</li>
          <li><strong>Worth watching (step 2):</strong> an official flood watch or advisory is in effect, or the wettest point has {LEVEL.heavyMm} mm or more, or most of the rain is upstream of you.</li>
          <li><strong>Nothing stands out (step 1):</strong> none of the above. This is not an all-clear. The data can miss a storm.</li>
        </ul>
        <p>
          Where the numbers come from: Spain's weather agency issues an orange warning at 80 mm and a red warning at 120 mm of rain in 12 hours for most of the
          country (180 mm in Valencia), and describes red as a very high risk for the population. We borrowed those two numbers before running the tests below
          and did not tune them afterwards. They are provisional. A place used to monsoon rain and a desert need different numbers, and we apply them to
          windows of 6 to 24 hours.
        </p>
        <p>What the tests showed:</p>
        <ul>
          <li>
            <strong>664 ordinary days</strong> for the Paiporta basin at 17:00: step 1 on 656 days, step 2 on 6, step 3 on 2. The two were 29 October 2024,
            the disaster, and 11 October 2025, which news reports called the worst day of another severe storm on the same coast. We have not checked
            whether this basin flooded that day.
          </li>
          <li><strong>Valencia replay:</strong> step 3 from 12:00. Water was in the streets of Paiporta at 18:55 and the phone alert came at 20:11.</li>
          <li><strong>Texas replays:</strong> step 3 from 01:00 for Kerrville and Comfort. The river reached flood stage at Kerrville at 05:45 and at Comfort at 09:20.</li>
          <li>
            That is three floods we already knew about and one basin's ordinary days. It does not show the label would catch the next flood, and it says
            nothing about places where the weather model misses the storm, as coarse models did for Valencia.
          </li>
        </ul>
        <p>
          Why take step 3 seriously: any flash flood can kill. The US National Weather Service says 6 inches (15 cm) of fast-moving water can knock over an
          adult and 12 inches (30 cm) can carry away most cars, and that over half of flood drownings happen in vehicles.
        </p>

        <h2>What it cannot do</h2>
        <ul>
          <li><strong>It never tells you a place is safe.</strong> Low numbers can be wrong, and floods have other causes.</li>
          <li>It shows rain, not floods. It does not predict water depth, flood extent, arrival time or a chance of flooding. The next section says why.</li>
          <li>The rain numbers are weather-model output, not measurements. Models misplace and weaken small, violent storms.</li>
          <li>The outline comes from terrain data at about 90 m. It is unreliable for very small watersheds, flat land, cities, karst, and where canals or pipes move water.</li>
          <li>It knows nothing about dam releases or failures, snowmelt, storm surge, saturated soil or blocked drains.</li>
          <li>It cannot alert you while it is closed. The watch list re-checks your places only while Dry Sky is open.</li>
          <li>It does not replace official warnings. If an official warning says move, move.</li>
        </ul>

        <h2>Why there is no predicted depth and no flood percentage</h2>
        <p>
          Rain tells you how hard the tap is running. How deep the water gets also depends on the shape of the tub and the size of the drain: how wet the soil
          already is, how steep the land is, how wide the channel is where you stand, what is built in it. Dry Sky has none of that, so any depth or percentage
          it showed would be invented. Instead it shows three honest things.
        </p>
        <ul>
          <li>
            <strong>How unusual is this?</strong> When you ask, we fetch about two years of daily rain from the archive of the same weather model, at {HISTORY_POINTS} points
            spread through the basin, and count on how many of those days the basin got less rain than now. It is a rank, not a probability. Two years is far too
            short to say "once in a hundred years", and the archive is model output, not measurements.
          </li>
          <li>
            <strong>Official warnings</strong> (United States only so far). We ask the US National Weather Service which alerts are in effect at your pin and at
            two points upstream of it. Their forecasters have the soil, river and radar information we lack.
          </li>
          <li>
            <strong>Measured river levels</strong> (United States only so far). We list river gauges that lie inside your watershed, so their water is heading
            toward you, with the latest level, the official flood level where one is set, and how much the level changed in the last one and three hours.
            A gauge level is the height on that gauge's own scale, not the depth of water where you are. Most small streams have no gauge.
          </li>
        </ul>

        <h2>Will that water reach you, and when?</h2>
        <p>
          <strong>Will it reach you?</strong> If it runs off, yes. That is what the outline means: every point inside it is uphill of your pin. When rain shows
          upstream, Dry Sky asks the same terrain service for the route water takes from the wettest spot down to you, draws it as a dashed line, and measures
          its length along the channel. A channel winds, so that length is longer than the straight-line distance: 1.2 to 1.5 times longer on the five routes we measured.
        </p>
        <p>
          <strong>When?</strong> We do not say, because our estimate failed its test. We shifted each sample point's hourly rain by its channel distance
          divided by a flood-wave speed of 1.5 to 3.5 metres per second, and asked when half of the rain that had fallen so far would be due at the pin.
        </p>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>Replay, looking at</th><th>Our estimate said</th><th>What happened</th></tr>
            </thead>
            <tbody>
              <tr><td>Paiporta, 17:00</td><td>11:52 to 15:55, already past</td><td>Water in the streets at 18:55</td></tr>
              <tr><td>Kerrville, 02:00</td><td>01:41 to 03:17</td><td>Flood stage at 05:45, crest at 06:45</td></tr>
              <tr><td>Comfort, 02:00</td><td>02:16 to 07:04</td><td>Flood stage at 09:20, crest at 11:00</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Wrong three times out of three, and each time too early, which is the dangerous direction: it would have told people the water had already gone by.
          The weather model puts the rain too early and too light, and the ground takes time to shed water that we do not model. So the app shows the route and
          the distance, and no clock time.
        </p>
        <p>
          One thing we could measure. In the July 2025 Texas flood, the US National Weather Service recorded when each river gauge reached flood stage and
          crested. Dividing our traced channel distances by those times, the flood wave moved at 6.6 to 11.5 km per hour between Hunt, Kerrville and Comfort
          (18, 41 and 59 km of channel). A study of 25 extreme flash floods in Europe found a typical speed of 3 metres per second, about 11 km per hour
          (<a href="https://doi.org/10.1016/j.jhydrol.2010.07.017" target="_blank" rel="noreferrer">Marchi and others, Journal of Hydrology, 2010</a>). The app
          quotes the Texas figure for scale only. It is one flood on one river, and rain that falls nearer to you arrives sooner.
        </p>

        <h2>The watch list</h2>
        <p>
          Your location (if you allow it) and the places you choose to watch are re-checked when you open Dry Sky and every half hour while it stays open,
          {WATCH_MAX} places at most, whatever screen you are on. When a place moves up a step, a band appears at the top, and if you turned on alerts for
          this device you also get a notification. This only works while Dry Sky is open, in front or in the background. A web page cannot wake a sleeping
          phone without a server, and Dry Sky has no server. For warnings that reach you while your phone is in your pocket, use your country's official alert system.
        </p>

        <h2>What our tests showed, including what failed</h2>
        <p>
          We replayed 29 October 2024 for Paiporta, Spain, using archived model data. Rain from midnight to 17:00 local time, in mm. The phone alert was sent at 20:11.
        </p>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>Weather model (grid)</th><th className="num">Pin</th><th className="num">Basin avg</th><th className="num">Wettest</th></tr>
            </thead>
            <tbody>
              <tr><td>AROME France (2.5 km), used in the replay</td><td className="num">19.7</td><td className="num">85.2</td><td className="num">255.6</td></tr>
              <tr><td>UK Met Office global (10 km)</td><td className="num">33.7</td><td className="num">67.0</td><td className="num">90.0</td></tr>
              <tr><td>ECMWF IFS (25 km)</td><td className="num">48.9</td><td className="num">57.2</td><td className="num">63.5</td></tr>
              <tr><td>ARPEGE Europe (11 km)</td><td className="num">75.7</td><td className="num">61.7</td><td className="num">91.0</td></tr>
              <tr><td>ICON-EU (7 km)</td><td className="num">120.3</td><td className="num">103.4</td><td className="num">128.9</td></tr>
              <tr><td>GFS (13 to 25 km)</td><td className="num">37.4</td><td className="num">30.8</td><td className="num">37.4</td></tr>
            </tbody>
          </table>
        </div>
        <p className="caption">
          The first row is the app's own replay data. The other rows are from a one-off check on 12 Dec 2026 with a slightly different sample grid (77 points).
        </p>
        <ul>
          <li>Only the fine model shows what happened: little rain at the town, a lot upstream. Coarse models smear the storm, and three of them put more rain on the town than the basin average. That is why Dry Sky asks for the finest model and tells you when only a coarse one exists.</li>
          <li>Even the fine model is far too low. A gauge at Turís measured 771.8 mm that day. The model's wettest point by 17:00 is 256 mm.</li>
          <li>The model shows about 20 mm at Paiporta. Observers there reported no rain at 19:03.</li>
          <li>
            A first false-alarm check: we ran the same 17:00 calculation for Paiporta on all 664 days the fine model's archive holds (2 Feb 2024 to 30 Nov 2025).
            An "upstream" sentence would have appeared on 7 days, about one in 95. The disaster day was the only day with 200 mm or more at the wettest point
            (256 mm, against 87 mm on the next highest of the seven). We do not know whether the other six days brought flooding.
          </li>
          <li>That is one basin, one model and one time of day. We have replayed only two events, both chosen because they were disasters. Nobody should treat these numbers as a warning system.</li>
        </ul>

        <h2>Where the data comes from</h2>
        <ul>
          <li>
            <strong>Watershed outlines:</strong> <a href="https://mghydro.com/watersheds/" target="_blank" rel="noreferrer">Global Watersheds</a> by Matthew Heberger (2022), built on MERIT-Hydro terrain data (Yamazaki and others, 2019). A free service run by one person.
          </li>
          <li>
            <strong>Rain:</strong> <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> (CC BY 4.0), which redistributes national weather models such as AROME (Météo-France), HRRR (NOAA), ICON (DWD) and UKV (UK Met Office). Free tier, non-commercial use.
          </li>
          <li>
            <strong>Map:</strong> <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a>, © OpenMapTiles, data from OpenStreetMap contributors, drawn with MapLibre GL JS.
          </li>
          <li>
            <strong>Rain archive for "How unusual is this?":</strong> the Open-Meteo Historical Forecast API, same models and licence as above.
          </li>
          <li>
            <strong>Official warnings:</strong> <a href="https://www.weather.gov/documentation/services-web-api" target="_blank" rel="noreferrer">US National Weather Service API</a>. Public domain.
          </li>
          <li>
            <strong>River levels:</strong> <a href="https://water.noaa.gov/" target="_blank" rel="noreferrer">US National Water Prediction Service</a> (NOAA), with many gauges run by the USGS. Public domain.
          </li>
          <li>
            <strong>Step thresholds and safety facts:</strong> AEMET warning thresholds as listed by{' '}
            <a href="https://maldita.es/clima/20241029/aviso-lluvia-nieve-aemet" target="_blank" rel="noreferrer">Maldita.es</a>; water depths from the US National Weather Service,{' '}
            <a href="https://www.weather.gov/safety/flood-turn-around-dont-drown" target="_blank" rel="noreferrer">Turn Around Don't Drown</a>.
          </li>
          <li><strong>Replay facts and times:</strong> each one is shown with its source inside the replay.</li>
        </ul>

        <h2>Who else works on this problem</h2>
        <ul>
          <li>National weather services issue official warnings, usually for a district. In several countries forecasters use the WMO Flash Flood Guidance System, which looks at rain basin by basin. It is a tool for forecasters, not the public.</li>
          <li>Google Flood Hub publishes river forecasts and a flash-flood likelihood on a coarse grid, mainly for cities.</li>
          <li>Global Watersheds draws the outline for any point but shows no rain. We build on it.</li>
          <li>An open-source project called "drainage" does part of this for the United States only.</li>
          <li>River apps such as RiverApp and Rivercast show river gauges you pick by name. Dry Sky lists the gauges upstream of any pin, but small ravines have none.</li>
        </ul>
        <p>We searched app stores, GitHub and Product Hunt with seventeen queries and found no public tool that shows rain over the watershed of any pin worldwide. Our search was limited and in English, so we may have missed one.</p>

        <h2>Privacy</h2>
        <p>
          No account, no tracking, no analytics. The only thing that leaves your device is the coordinates of your pin and of the sample points, sent to the watershed and weather services so they can answer. For pins in the United States, the pin and two upstream points are also sent to the US National Weather Service, and the area around the basin to the US river gauge service. If you turn on "Use my location", your device's location is rounded to about 100 metres and used as a pin like any other; it is not stored, only the fact that you turned the setting on. Your watch list stays in this browser. You can erase them from the menu.
        </p>

        <h2>About</h2>
        <p>
          Built for the Blind Spot Hackathon, December 2026, with Claude (Anthropic) as the coding assistant. The code, the research notes and the full history are public at{' '}
          <a href="https://github.com/legofan10/dry-sky" target="_blank" rel="noreferrer">github.com/legofan10/dry-sky</a>.
        </p>
        <p><button className="btn primary" onClick={onBack}>Back to the map</button></p>
      </article>
    </div>
  );
}
