# Requirements

## Goal

Build a Raspberry Pi 5 friendly Spotify album-art display named `spotify-display`.

When music is playing on the configured Spotify account, the application should display the current album cover.

## Functional Requirements

- The app must connect to a user Spotify account using Spotify OAuth.
- The app must store a refresh token locally after the first successful login.
- The app must fetch the currently playing track from Spotify.
- The app must show album art in monitor mode.
- The app must provide an LED preview mode for later hardware work.
- The user must be able to choose monitor or LED mode when starting the app.
- The app must expose browser URLs for both modes.
- The app must show a clear login option when Spotify is not connected.
- The app must avoid unnecessary Spotify API calls.

## Non-Functional Requirements

- The app should run on Raspberry Pi 5.
- The app should use Node.js 20 or newer.
- The app should avoid heavy dependencies.
- The app should be easy to start from a terminal.
- Configuration should live in `.env`.
- Secrets should not be committed to source control.
- Documentation should be browsable from a local markdown server.

## Current Constraints

- Real LED panel output is not implemented yet.
- LED mode currently renders a browser preview.
- Spotify only reports tracks for the authenticated user account.
- Spotify playback must be active on at least one Spotify device for current playback data to appear reliably.

## Required External Accounts

- Spotify account.
- Spotify Developer Dashboard app.

## Required Local Software

- Node.js 20 or newer.
- npm.
- A browser, such as Chromium.
- Raspberry Pi OS or another Linux environment for Raspberry Pi deployment.

## Required Spotify App Settings

Create a Spotify app at:

```text
https://developer.spotify.com/dashboard
```

Add a redirect URI matching your local app port:

```text
http://127.0.0.1:3001/callback
```

If you use port `3000`, use this instead:

```text
http://127.0.0.1:3000/callback
```

