# Features — Dry Sky

Four tiers. We build from the top and cut from the bottom. Every feature has to earn its place.

Difficulty: S is under an hour, M is one to two hours, L is more.

## Tier 1. Essential (the product does not exist without these)

| # | Feature | Purpose | How the user meets it | Data needed | How it works | Depends on | Size | How we test it |
|---|---|---|---|---|---|---|---|---|
| E1 | **Drop a pin** | Say where you are or will be | Tap the map, or tap "Use my location" | Map tiles; phone location only if asked | Map click gives coordinates | Map | S | Walk-through test taps a point |
| E2 | **Watershed outline** | Show the land that drains to you | Outline draws itself; area shown | Global Watersheds API | One request, cached on the phone | E1 | S | Recorded real responses; area matches 413 km² for Paiporta |
| E3 | **Three numbers** | The whole answer in three seconds | Sheet shows pin, basin average, wettest upstream with distance, for last 6 h and next 24 h | Open-Meteo, finest model | Sample points inside the outline; average and maximum | E2 | M | Unit tests on known inputs; replay figures match `RESEARCH.md` |
| E4 | **Hourly bars** | Show when, not only how much | Expand the sheet | Same data | Small SVG chart | E3 | S | Visual check and values on tap |
| E5 | **Honest labels** | Keep trust | Always visible: model name, grid size, data age, "not a safety statement" | From the responses | Fixed text plus response details | E3 | S | Checklist in `TESTING.md` |
| E6 | **Method and limits page** | Let anyone check our reasoning | "How this works" link | Static | Plain page with sources | — | S | Read-through against `RESEARCH.md` |
| E7 | **Replay: Valencia 2024** | Prove the idea on a real event | One tap from the first screen | Bundled data with sources | Loads saved outline and rainfall | E3 | M | Numbers equal the recorded test |

## Tier 2. Competitive (what makes it better than a demo)

| # | Feature | Purpose | Size | Notes |
|---|---|---|---|---|
| C1 | **Rain dots on the map** | See where in the basin the rain fell | S | Same data as E3, drawn as coloured dots with a legend |
| C2 | ~~Travel-time band~~ | "Water from there could take roughly 2 to 6 hours" | M | **Cut after testing (D15).** The rule was: ships only if it matches the replay timings. It did not, in any of the three |
| C14 | **"How serious is this?"** | One plain bottom line in three steps, by published rules | M | Built Sat evening (D16). Tested on 664 days and the three replays |
| C15 | **First-time intro** | Someone who has never seen the app understands it in a minute | S | Picture, three steps, three buttons; also in the menu |
| C16 | **My location and places list** | Opens on where you are; lists your places like a weather app | M | Location only after a tap; rounded to about 100 m; not stored (D17) |
| C17 | **Alerts while open** | A band, and an optional notification, when a place moves up a step | S | Cannot run while the app is closed (D10 still holds) |
| C18 | **Light / dark switch** | Follows the device, or the person's choice | S | Menu, "Appearance" |
| C13 | **The water's route** | Answers "is that water heading for me?": dashed line from the wettest spot to the pin, and its length along the channel | S | Built Sat evening. Global Watersheds flow-path service. No arrival time |
| C3 | **Replay: Texas 2025, with a time slider** | A second event in a second country; shows the average-versus-hotspot lesson | M | Kerrville and Comfort pins |
| C4 | **Place search** | Faster than panning the map | S | Open-Meteo geocoding |
| C5 | **Watch list** (was "Saved places") | Home, campsite, parents' house, re-checked each time the app opens and every half hour while open | S | Phone storage only. Not a background alert (D14) |
| C10 | **"How unusual is this?"** | Context without an invented score: rank against the basin's last two years | M | Built Sat evening. On request, cached a week (D12) |
| C11 | **Official warnings, pin and upstream** | Put the forecasters' judgement next to our numbers | S | US National Weather Service; US only (D13) |
| C12 | **Upstream river gauges** | Measured level, official flood level, rate of rise | M | NOAA water prediction service; US only (D13) |
| C6 | **Units** | mm or inches, km or miles | S | Follows the phone's region, with a switch |
| C7 | **Dark mode** | Night use | S | Tokens already defined |
| C8 | **Add to home screen** | Feels like an app | S | Web manifest and icon |
| C9 | **"What the forecast said the day before"** | Shows a warning signal existed in public data | M | Previous Runs API, replays only |

## Tier 3. Hackathon demonstration

| # | Feature | Purpose | Size |
|---|---|---|---|
| H1 | **"Then" card in each replay** | One screen: what Dry Sky would have shown at 17:00, when water arrived, when the alert came | S |
| H2 | **Shareable link** | A judge opens the exact view. Coordinates go in the part of the link that is not sent to any server | S |
| H3 | **Evidence table in the app** | Our test results, including the models that failed | S |
| H4 | **"Who else works on this" section** | Required by the rules; credits the services we build on | S |

## Tier 4. Future (not built now, and the app will not pretend otherwise)

| Feature | Why later |
|---|---|
| **Background alerts for the watch list** | Needs a server that checks while the phone sleeps. First priority after the hackathon. The watch list (C5) is the server-less version |
| **Measured rain** (radar and gauges, such as NOAA MRMS in the US) | Much better than model rain; needs server-side decoding |
| **"How unusual" against 20 years or more** | Version 1 compares with two years of model archive (C10). A long record needs a different dataset and its own validation |
| **Predicted flood depth or probability** | Asked for and declined (D12): needs soil, slope and channel data we do not have. Would be an invented number |
| **Official warnings and gauges outside the US** | Each country publishes these differently. Europe (MeteoAlarm) is the next candidate |
| **Route check** | Mark the stream crossings on a drive and the rain above each |
| **Upstream dams layer** | Open dataset exists (Global Dam Watch) |
| **Official alerts beside our numbers** | US first (tested and working), then Europe |
| **Our own watershed service** | Removes reliance on one volunteer's server |
| **More languages** | Spanish first |
| **Native apps in the stores** | Wrap the web app with Capacitor |
| **Home-screen widget, offline region packs** | Native-only |

## Deliberately cut

| Cut | Why |
|---|---|
| A single risk score or traffic-light colour | It would be an invented number, and green would mean "safe" |
| Accounts and sign-in | Nothing needs them, and they add privacy risk |
| A chat assistant | The project's own test: if a chatbot could do it, it is not the product |
| Onboarding carousel | One sentence on the empty screen does the job |
| Social features, streaks, badges | Not what this is for |
| Radar animation | Every weather app has it; it pulls attention from the three numbers |
| Flood depth or extent maps | We cannot compute them honestly |

## Wording rules (the only "logic" between numbers and words)

Let P be rain at the pin, A the basin average and W the wettest upstream sample, for the chosen window. The trigger values are provisional, are printed on the method page, and will be tuned against the replays.

| Condition | Sentence |
|---|---|
| W under 5 mm | "Little rain shows in the data for the land above you." |
| A at least 10 mm and A at least 3 times P | "Most of the rain is falling upstream of you, not on you." |
| W at least 50 mm and W at least 5 times A | "A heavy, concentrated storm is X km upstream. The basin average hides it." |
| Otherwise | "Rain here and upstream is similar." |

Every sentence is followed by: "This is not a safety statement. Follow official warnings."

## Challenges to the original brief

- **Native iOS and Android now:** postponed. See `DECISIONS.md` D2.
- **Push notifications, background processing, cloud storage, authentication:** postponed, because each needs a server and none is needed to prove the idea.
- **Machine learning:** rejected for now. No ground truth to train on.
- **Splash screen, multi-step onboarding, notification screen, account screens:** removed. The brief said to include only what is necessary.
