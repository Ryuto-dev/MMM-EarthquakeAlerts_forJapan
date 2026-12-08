# MMM-EarthquakeAlerts_forJapan

A [MagicMirror²](https://github.com/MagicMirrorOrg/MagicMirror) module for earthquake, tsunami
and Early Earthquake Warning (EEW) alerts in Japan, built on the
[P2P Quake API](https://www.p2pquake.net/) (WebSocket / REST, no API key required).

日本語のドキュメントは [README.ja.md](README.ja.md) を参照してください。

## Features

- **Real-time earthquake information** over a WebSocket connection (low latency)
- **Emergency Earthquake Warnings (EEW)** with a blinking alert display
- **Tsunami advisories / warnings** colour-coded by grade
- **Seismic intensity badges** coloured following the Japan Meteorological Agency scale
- **Two display modes** — always-on list (`list`) or transient notifications (`notification`)
- **Fullscreen alerts** for strong quakes (intensity 5-lower and above), EEW and tsunami warnings
- **Test mode** — verify the display without waiting for a real earthquake (hotkeys, console API
  or notifications from other modules)
- **Automatic reconnection** of the WebSocket (via `reconnecting-websocket`)
- **REST fallback** polling when the WebSocket is unavailable
- **Duplicate suppression** so the same event is never shown twice

## Display modes

### `displayMode: "list"` (default)

Earthquake information is always shown in a list — suitable for side positions such as `top_right`.

```
┌──────────────────────────────────┐
│  ⚠ 緊急地震速報（警報）          │
│    宗谷地方北部  M5.5            │
│    上川地方北部(5弱)             │
├──────────────────────────────────┤
│  🌊 津波注意報                   │
│  【津波注意報】青森県太平洋沿岸  │
│    予想高さ: １ｍ                │
├──────────────────────────────────┤
│ [3] 宮古島近海                   │
│     M4.0 / 深さ 50km / 20:53    │
│                                  │
│ [2] 千葉県北西部                 │
│     M3.2 / 深さ 80km / 18:22    │
└──────────────────────────────────┘
```

### `displayMode: "notification"`

**Nothing is rendered while it is quiet** (`display:none`, height 0), so the layout is not
occupied at all. When an earthquake occurs, a notification appears and disappears automatically
after a set duration. Best for `top_bar` / `top_center` when the mirror should normally stay clean.

```
　　　　　　　　　(nothing while quiet)

[on an event]
┌────────────────────────────────────────────────────────┐
│ [3] 震度3 宮古島近海  M4.0 / 深さ 50km / 17:42        │
└────────────────────────────────────────────────────────┘
  ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔  ← remaining-time bar
```

When several events are active at once they are sorted by severity (EEW → tsunami → intensity).

### Fullscreen alert (`fullscreenAlert: true`)

For strong earthquakes, EEW and tsunami warnings, an overlay similar to MagicMirror's `alert`
module covers the whole screen so it can be noticed from a distance.

```
╔════════════════════════════════════════════════╗
║                     🌏                         ║
║              震度7 宮城県沖                    ║
║          最大震度  ┃    7    ┃                 ║
║      M8.1 / 深さ 20km / 17:42 / 津波予報あり   ║
║        ［ 身の安全を確保してください ］        ║
╚════════════════════════════════════════════════╝
```

## Installation

```bash
cd ~/MagicMirror/modules
git clone https://github.com/Ryuto-dev/MMM-EarthquakeAlerts_forJapan.git
cd MMM-EarthquakeAlerts_forJapan
npm install --omit=dev
```

The only runtime dependencies are `reconnecting-websocket` and `ws`. Installing them at the
MagicMirror root (`~/MagicMirror`) works as well, in which case you can skip the `npm install`
above.

## Update

```bash
cd ~/MagicMirror/modules/MMM-EarthquakeAlerts_forJapan
git pull
npm install --omit=dev
```

## Configuration

Add the module to the `modules` array in `~/MagicMirror/config/config.js`.

### Minimal configuration

```js
{
  module: "MMM-EarthquakeAlerts_forJapan",
  position: "top_right",
  header: "地震情報",
  config: {}
}
```

### Full example

```js
{
  module: "MMM-EarthquakeAlerts_forJapan",
  position: "top_right",
  header: "地震情報",
  config: {
    maxQuakes: 5,            // maximum number of earthquakes shown
    maxAge: 24,              // ignore events older than this many hours
    minScale: 30,            // minimum intensity shown (30 = 震度3 and above)
    showEEW: true,
    showTsunami: true,
    showQuakeInfo: true,
    showPointDetails: true,  // observation points per area
    showTimestamp: true,
    showMagnitude: true,
    showDepth: true,
    showTsunamiStatus: true,
    compactMode: false,
    colorizeByScale: true,
    blinkOnEEW: true,
    showIcon: true,
    useWebSocket: true,
    useRESTFallback: true,
    restUpdateInterval: 300, // REST polling interval (seconds)
    animationSpeed: 1000
  }
}
```

### Recommended notification-mode configuration

Hidden while quiet, a notification on `top_bar` only when something happens.

```js
{
  module: "MMM-EarthquakeAlerts_forJapan",
  position: "top_bar",
  // Do not set `header`: MagicMirror renders the header even when the module
  // body is hidden, which would leave a stray title on the screen.
  config: {
    displayMode: "notification",

    minScale: 30,               // ignore anything below 震度3
    notificationDuration: 300,  // keep it on screen for 5 minutes
    notificationMaxItems: 1,    // one notification at a time
    notificationFreshness: 600, // ignore events older than 10 minutes
    notificationCompact: true,  // single-line layout for top_bar

    // Announce only strong earthquakes on the whole screen
    fullscreenAlert: true,
    fullscreenMinScale: 45,     // 震度5弱 and above
    fullscreenDuration: 30
  }
}
```

### Fullscreen alerts only, keeping the list

```js
{
  module: "MMM-EarthquakeAlerts_forJapan",
  position: "top_right",
  header: "地震情報",
  config: {
    displayMode: "list",
    fullscreenAlert: true,
    fullscreenMinScale: 45,           // 震度5弱 and above
    fullscreenOnEEW: true,            // always fullscreen on EEW
    fullscreenOnTsunamiWarning: true, // always fullscreen on tsunami warnings
    fullscreenDuration: 30
  }
}
```

## Options

### Display mode

| Option | Description | Type | Default |
|---|---|---|---|
| `displayMode` | `"list"` (always shown) or `"notification"` (only on an event) | `string` | `"list"` |

### Display

| Option | Description | Type | Default |
|---|---|---|---|
| `maxQuakes` | Maximum number of earthquake entries | `int` | `5` |
| `maxAge` | Maximum age of entries shown, in hours | `int` | `24` |
| `minScale` | Minimum intensity shown | `int` | `-1` (all) |
| `animationSpeed` | DOM update animation speed (ms) | `int` | `1000` |

### Display toggles

| Option | Description | Type | Default |
|---|---|---|---|
| `showEEW` | Show Emergency Earthquake Warnings | `bool` | `true` |
| `showTsunami` | Show tsunami information | `bool` | `true` |
| `showQuakeInfo` | Show earthquake information | `bool` | `true` |
| `showPointDetails` | Show observation points | `bool` | `false` |
| `showTimestamp` | Show occurrence time | `bool` | `true` |
| `showMagnitude` | Show magnitude | `bool` | `true` |
| `showDepth` | Show hypocentre depth | `bool` | `true` |
| `showTsunamiStatus` | Show domestic tsunami status | `bool` | `true` |

### Entry size caps

Some P2P Quake payloads are very long (long `freeFormComment` texts, dozens of areas or
observation points). These caps keep every entry's height bounded.

| Option | Description | Type | Default |
|---|---|---|---|
| `maxCommentLength` | Characters kept from a free-form comment | `int` | `160` |
| `maxAreaItems` | Area names shown before “ほか” (and more) | `int` | `6` |
| `maxPointAddresses` | Observation-point addresses per intensity tier | `int` | `8` |

### Style

| Option | Description | Type | Default |
|---|---|---|---|
| `compactMode` | Compact single-line layout | `bool` | `false` |
| `colorizeByScale` | Colour by intensity | `bool` | `true` |
| `blinkOnEEW` | Blink on an EEW | `bool` | `true` |
| `showIcon` | Show the intensity badge | `bool` | `true` |

### Notification mode (`displayMode: "notification"` only)

| Option | Description | Type | Default |
|---|---|---|---|
| `notificationDuration` | Seconds a notification stays visible | `int` | `300` (5 min) |
| `notificationEEWDuration` | Seconds for EEW (`0` = use `notificationDuration`) | `int` | `0` |
| `notificationTsunamiDuration` | Seconds for tsunami (`0` = use `notificationDuration`) | `int` | `0` |
| `notificationMaxItems` | Notifications shown at the same time | `int` | `1` |
| `notificationMinScale` | Minimum intensity that triggers a notification (`-1` = follow `minScale`) | `int` | `-1` |
| `notificationFreshness` | Ignore events older than this many seconds (`0` = disabled) | `int` | `600` (10 min) |
| `notificationBlink` | Blink the notification while shown | `bool` | `true` |
| `notificationBlinkDuration` | Seconds to blink (`0` = whole lifetime) | `int` | `30` |
| `notificationCompact` | Single-line layout (suited to `top_bar`) | `bool` | `true` |
| `notificationShowCountdown` | Show the remaining-time bar | `bool` | `true` |
| `notifyOnInitialLoad` | Notify for the backlog fetched at startup | `bool` | `false` |

`notificationFreshness` and `notifyOnInitialLoad: false` mean a restart of MagicMirror never
produces a notification for an earthquake that happened hours earlier.

### Fullscreen alert

Works in both `list` and `notification` modes.

| Option | Description | Type | Default |
|---|---|---|---|
| `fullscreenAlert` | Enable the fullscreen overlay | `bool` | `false` |
| `fullscreenMinSeverity` | Minimum severity for fullscreen (1–3) | `int` | `3` |
| `fullscreenMinScale` | Minimum intensity for earthquakes | `int` | `45` (震度5弱) |
| `fullscreenDuration` | Seconds shown (`0` = until the notification expires) | `int` | `30` |
| `fullscreenOnEEW` | Always fullscreen on an EEW | `bool` | `true` |
| `fullscreenOnTsunamiWarning` | Always fullscreen on tsunami warnings | `bool` | `true` |
| `fullscreenBlink` | Pulse the overlay background | `bool` | `true` |
| `fullscreenDimBackground` | Darken everything behind the overlay | `bool` | `true` |

#### Severity

| Severity | Condition | Colour |
|---|---|---|
| `1` | Earthquake below 震度5弱 / tsunami advisory lifted | Blue (info) |
| `2` | 震度5弱・5強 / tsunami advisory | Orange (caution) |
| `3` | 震度6弱 and above / EEW (warning) / tsunami warning | Red (alert) |

### Test mode

| Option | Description | Type | Default |
|---|---|---|---|
| `testMode` | Enable test mode (**`false` in production**) | `bool` | `false` |
| `testHotkeys` | Fire scenarios with `Ctrl+Shift+<key>` | `bool` | `true` |
| `testAutoRun` | Cycle through the scenarios automatically | `bool` | `false` |
| `testAutoRunInterval` | Seconds between auto-run scenarios | `int` | `20` |
| `testShowBadge` | Show the “TEST MODE” badge | `bool` | `true` |
| `testScenarioOnStart` | Scenario fired once after startup | `string` | `null` |
| `testStartDelay` | Delay before `testScenarioOnStart` (seconds) | `int` | `3` |

### Data source

| Option | Description | Type | Default |
|---|---|---|---|
| `useWebSocket` | Receive real-time data over WebSocket | `bool` | `true` |
| `useRESTFallback` | Use the REST API as a fallback | `bool` | `true` |
| `restUpdateInterval` | REST polling interval (seconds) | `int` | `300` |
| `wsEndpoint` | WebSocket endpoint | `string` | `wss://api.p2pquake.net/v2/ws` |
| `restEndpoint` | REST API endpoint | `string` | `https://api.p2pquake.net/v2` |

### Intensity (`minScale`) values

| Value | Intensity |
|---|---|
| `-1` | show all |
| `10` | 震度1 |
| `20` | 震度2 |
| `30` | 震度3 |
| `40` | 震度4 |
| `45` | 震度5弱 |
| `50` | 震度5強 |
| `55` | 震度6弱 |
| `60` | 震度6強 |
| `70` | 震度7 |

## How it works

### WebSocket reconnection

[reconnecting-websocket](https://github.com/pladaria/reconnecting-websocket) reconnects
automatically after a dropped connection.

- first retry after 1–4 s (randomised)
- maximum retry interval 60 s
- growth factor 1.5
- unlimited retries

### Data flow

```
P2P Quake API (WebSocket) ──→ node_helper.js ──→ MMM-EarthquakeAlerts_forJapan.js
         │                          │                        │
         │  wss://api.p2pquake.net  │  socketNotification    │  DOM update
         │                          │                        │
P2P Quake API (REST) ─────────→ (fallback)             browser
```

### Duplicate suppression

- WebSocket and REST can deliver the same event, so events are deduplicated by their `id`
- up to 1000 IDs are remembered, bounding memory use
- after the first load, REST polling only forwards **new** events, so a polling cycle never
  re-fires a notification for an earthquake that was already shown

## Testing without a real earthquake

```js
config: {
  displayMode: "notification",
  fullscreenAlert: true,
  testMode: true,        // enable (set back to false for production)
  testShowBadge: true    // show the TEST MODE badge so test data is obvious
}
```

Test data carries the `【テスト】` / `TEST DATA` markers, so it cannot be mistaken for a real
earthquake.

### 1. Hotkeys (`testHotkeys: true`)

Press `Ctrl + Shift + <key>` on the MagicMirror screen.

| Key | Scenario |
|---|---|
| `Ctrl+Shift+1` | 震度2 千葉県北西部 |
| `Ctrl+Shift+2` | 震度3 宮古島近海 |
| `Ctrl+Shift+3` | 震度4 茨城県沖 |
| `Ctrl+Shift+4` | 震度5強 石川県能登地方 |
| `Ctrl+Shift+5` | 震度6強 熊本県熊本地方 |
| `Ctrl+Shift+6` | 震度7 宮城県沖 |
| `Ctrl+Shift+0` | stale event (30 min old — must not notify) |
| `Ctrl+Shift+E` | EEW (warning) |
| `Ctrl+Shift+C` | EEW cancelled |
| `Ctrl+Shift+T` | tsunami advisory |
| `Ctrl+Shift+M` | major tsunami warning |
| `Ctrl+Shift+X` | tsunami advisory lifted |
| `Ctrl+Shift+Q` | clear everything |

### 2. Browser console

Start MagicMirror with `npm start dev` and use the DevTools console:

```js
MMMEarthquakeTest.list()        // available scenarios
MMMEarthquakeTest.run("quake7") // fire 震度7
MMMEarthquakeTest.clear()       // clear everything
```

### 3. From other modules

```js
this.sendNotification("EARTHQUAKE_TEST", "quake7");
this.sendNotification("EARTHQUAKE_TEST_CLEAR");
this.sendNotification("EARTHQUAKE_DISMISS_FULLSCREEN"); // testMode not required
```

`EARTHQUAKE_TEST` / `EARTHQUAKE_TEST_CLEAR` are only accepted with `testMode: true`, so they are
ignored in a production configuration.

### 4. Without MagicMirror (developers)

```bash
npm install          # includes the dev dependencies (ESLint 10 — needs Node 20.19+ / 22.13+)
npm test             # headless verification of the notification lifecycle
npm run lint         # ESLint
npm run preview      # browser preview on http://localhost:8080
```

`npm run preview` loads the real `MMM-EarthquakeAlerts_forJapan.js` / `.css` on top of a small
MagicMirror shim and offers a button for each scenario. Opening
`http://localhost:8080/preview/browser-check.html` runs the in-browser layout and CSS animation
self-check.

`preview/screenshot.py` renders the module in a headless browser and writes PNGs (requires
Python, Playwright and a running preview server). No screenshot is committed to the repository
yet — run it locally if you want one for a release page.

## Dependencies

- [reconnecting-websocket](https://www.npmjs.com/package/reconnecting-websocket) — automatic
  WebSocket reconnection
- [ws](https://www.npmjs.com/package/ws) — WebSocket implementation for Node.js

## About the P2P Quake API

This module uses the JSON API v2 / WebSocket API of [P2P Quake](https://www.p2pquake.net/).

- free of charge for commercial and non-commercial use
- no API key required
- specification: [JSON API v2](https://www.p2pquake.net/develop/json_api_v2/)
- secondary use: [P2P地震情報 二次利用](https://www.p2pquake.net/secondary_use/)

### Rate limits

- `/history`: 60 requests per minute per IP address
- WebSocket: no limit (the recommended way to connect)

## Development sandbox

P2P Quake provides a sandbox for development.

```js
config: {
  wsEndpoint: "wss://api-realtime-sandbox.p2pquake.net/v2/ws",
  restEndpoint: "https://api-v2-sandbox.p2pquake.net/v2"
}
```

The sandbox WebSocket is closed after 10 minutes and the number of concurrent connections is
limited.

## Troubleshooting

### Nothing is displayed

1. Check the MagicMirror log (`npm start dev`)
2. Check the WebSocket connection state
3. Check connectivity to the REST API:
   `curl https://api.p2pquake.net/v2/history?codes=551&limit=5`
4. Make sure `minScale` is not too high

### The WebSocket disconnects often

- check the network
- make sure WSS (443) is allowed through the firewall
- `reconnecting-websocket` reconnects automatically, so short disconnections are expected

### The layout is broken

- make sure a Japanese font (Noto Sans JP and similar) is installed
- make sure `position` is a valid MagicMirror position

### Something is shown while quiet in notification mode

- check that `header` is not set; MagicMirror draws the header even when the module body is hidden
- with `testMode: true` and `testShowBadge: true` the “TEST MODE” badge stays visible; set
  `testMode: false` in production

### No notification appears

1. `minScale` / `notificationMinScale` may be too high
2. events older than `notificationFreshness` (10 minutes by default) are not notified
3. the backlog fetched at startup is not notified (`notifyOnInitialLoad: true` changes that)
4. set `testMode: true` and fire a scenario with a hotkey to verify the display itself

### The fullscreen alert does not appear

1. `fullscreenAlert: true` must be set (default `false`)
2. for earthquakes the intensity must reach `fullscreenMinScale` (震度5弱 by default)
3. tsunami advisories do not go fullscreen by default (warnings and above do)
4. try `Ctrl+Shift+6` (震度7)

## License

MIT — see [LICENSE](LICENSE).

## Acknowledgements

- [P2P Quake (P2P地震情報)](https://www.p2pquake.net/) — earthquake API
- [MagicMirror²](https://magicmirror.builders/) — the smart mirror platform
- [MMM-EarthquakeAlerts](https://github.com/dathbe/MMM-EarthquakeAlerts) — conceptual reference
