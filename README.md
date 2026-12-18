# Bethel Radio Fort Worth

Official open-source Progressive Web App (PWA) for Bethel Radio Fort Worth.

- Live stream: RadioBoss `https://c25.radioboss.fm/stream/419`
- Station identification: 99.9 FM - KFTW-LP
- Public app domain planned: `https://app.bethelradiofw.com`
- License: MIT

## Features

- Responsive radio player for desktop and mobile.
- Installable PWA with home-screen icons.
- Supplied Bethel Radio logo and blue gradient branding.
- Live audio through the station's RadioBoss stream.
- Service-worker caching for the application shell.

## Local development

Serve the repository root with any local static HTTP server. A PWA service worker requires HTTPS in production (localhost is allowed for development).

## Deployment

Connect this repository to Cloudflare Pages and use the repository root as the build output directory. No build command is required for the static PWA.

After the first deployment, configure the custom hostname `app.bethelradiofw.com` in Cloudflare Pages and add the DNS record requested by Cloudflare.

## Stream configuration

The stream URL lives in `stream-config.js`. It is currently configured to the station-provided RadioBoss endpoint. Browser audio support and stream availability depend on the stream server and browser environment.

## Privacy

This app does not collect listener accounts or personal data. The browser connects to the configured third-party audio stream when a listener presses Play.

## Live track information (RadioBOSS API)

The app can show the current song, the next scheduled song (when RadioBOSS provides it), and the five most recently played tracks.

To enable it, configure these values on the Cloudflare Worker:

The current station links show the server `https://c25.radioboss.fm` and the station number `419` in the playlist and stream paths. These are preconfigured as defaults in the Worker.

1. `RADIOBOSS_API_KEY` (Secret): generate or copy the API key in RadioBOSS Cloud under **Settings → Account**. Add it as a Cloudflare Worker secret. Never put this key in GitHub or browser code.
2. Only if RadioBOSS shows different values in **Information → API**, add `RADIOBOSS_API_BASE_URL` and/or `RADIOBOSS_STATION_ID` as Worker variables to override the defaults.

The Worker provides a same-origin `/api/now-playing` endpoint and keeps the RadioBOSS API key on the server. The browser polls for updates every 30 seconds.

RadioBOSS API documentation: https://www.radioboss.fm/support/radioboss-cloud/api/api-info/


## Station configuration

The Worker defaults to the RadioBOSS Cloud server `https://c25.radioboss.fm` and station ID `419`. Only the API key needs to be added as a Cloudflare runtime secret named `RADIOBOSS_API_KEY`.
