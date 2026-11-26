# Skycast Weather Dashboard

A responsive, installable weather dashboard built with plain HTML, CSS, and JavaScript. It fetches live forecasts from the public [Open-Meteo API](https://open-meteo.com/) and does not require an API key.

## Features

- Current conditions, apparent temperature, humidity, and precipitation
- 24-hour and 7-day forecasts
- City search and optional browser geolocation
- Celsius/Fahrenheit and matching wind/precipitation units
- Responsive layout with a web app manifest for installation on supported browsers
- No framework, build step, or API key required

## Run locally

Serve the project directory with any static web server. For example:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`. Geolocation requires localhost or HTTPS and browser permission.

## Deploy

This is a static site: publish the repository root with GitHub Pages or any static hosting provider. The API requests go directly from the browser to Open-Meteo. The dashboard credits Open-Meteo in its footer; review the provider's current terms and attribution requirements before redistributing.

## Install as an app

Deploy over HTTPS, then use your browser's **Install app** or **Add to Home Screen** option. The manifest provides the app name, icon, and standalone display settings. Offline forecasts are not cached.
