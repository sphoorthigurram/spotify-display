# Analysis

## Problem

The project needs to show the album cover for the song currently playing on a Spotify account. The first target display is a normal monitor for testing. The later target is an LED display.

## Chosen Approach

The app is split into three responsibilities:

- Spotify API access in `src/spotify.js`.
- HTTP application server in `src/server.js`.
- Browser display screens in `public/`.

This keeps the Spotify connection independent from the display type. Monitor mode and LED mode both use the same `/api/current` endpoint.

## Why Browser Output First

A browser output is the simplest reliable way to test on a monitor and Raspberry Pi HDMI display.

Benefits:

- Easy to debug.
- Works on a laptop and Raspberry Pi.
- Can be launched in Chromium kiosk mode.
- Avoids hardware-specific LED code while the Spotify integration is being developed.

## Why No Required npm Libraries

The current project uses Node.js built-in APIs instead of installing dependencies.

This was chosen because:

- Raspberry Pi deployments are easier with fewer dependencies.
- The required server behavior is simple.
- Node 20 includes `fetch`, so no HTTP client library is needed.
- OAuth and static serving can be handled with built-in modules.

## Spotify Authentication Flow

The app uses Spotify Authorization Code flow:

- User clicks `Connect Spotify`.
- Browser goes to Spotify login/approval page.
- Spotify redirects back to `/callback`.
- App exchanges the temporary code for an access token and refresh token.
- App saves the token data in `data/spotify-token.json`.
- Future requests refresh the token automatically.

## Data Flow

```text
Browser display
    ↓
GET /api/current
    ↓
Node server
    ↓
Spotify token loader/refresher
    ↓
Spotify Web API
    ↓
Normalized current-track JSON
    ↓
Browser renders album cover
```

## Current API Endpoint

The display pages call:

```text
GET /api/current
```

Example response shape:

```json
{
  "pollIntervalMs": 5000,
  "updatedAt": "2026-05-28T00:00:00.000Z",
  "isPlaying": true,
  "progressMs": 42000,
  "track": {
    "id": "spotify_track_id",
    "name": "Track Name",
    "artists": "Artist Name",
    "album": "Album Name",
    "durationMs": 180000,
    "imageUrl": "https://...",
    "imageWidth": 640,
    "imageHeight": 640
  }
}
```

