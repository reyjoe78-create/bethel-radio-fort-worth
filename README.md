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
