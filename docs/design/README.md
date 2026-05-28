# Design

## Architecture

```text
src/cli.js
    Starts the app and lets the user choose monitor or LED mode.

src/config.js
    Loads .env and exposes configuration.

src/server.js
    Runs the HTTP server, static pages, login callback, and API route.

src/spotify.js
    Handles Spotify OAuth, token refresh, and current-track fetching.

src/docs-server.js
    Runs the local markdown documentation server.

public/
    Browser UI for monitor mode, LED preview mode, and shared client scripts.

docs/
    Project documentation tree.
```

## Display Modes

### Monitor Mode

File:

```text
public/monitor.html
```

Script:

```text
public/scripts/monitor.js
```

Purpose:

- Full-screen album cover display.
- Blurred album art background.
- Track title, artist, playback state, and progress bar.

URL:

```text
http://127.0.0.1:3001/monitor
```

### LED Preview Mode

File:

```text
public/led.html
```

Script:

```text
public/scripts/led.js
```

Purpose:

- Shows a 64x64 pixelated preview of the current album cover.
- Gives the future LED renderer the same data shape it will need.

URL:

```text
http://127.0.0.1:3001/led
```

## Configuration

Configuration is loaded from `.env`.

Example:

```env
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
SPOTIFY_REDIRECT_URI=http://127.0.0.1:3001/callback
PORT=3001
HOST=127.0.0.1
POLL_INTERVAL_MS=5000
```

## Local Files Created at Runtime

```text
data/spotify-token.json
```

This file stores the Spotify token data after login. It should stay local and private.

## Libraries and APIs Used

The app currently uses only built-in Node.js and browser APIs.

### Node.js Built-In Modules

- `node:http`: creates the application server and documentation server.
- `node:fs`: checks and loads `.env` in `src/config.js`.
- `node:fs/promises`: reads and writes token files and markdown docs.
- `node:path`: safely builds local file paths.
- `node:url`: detects direct script execution.
- `node:crypto`: creates a random OAuth state value.
- `node:readline/promises`: asks the user to choose monitor or LED mode.
- `node:process`: reads command-line input and writes terminal output.

### Node.js Global APIs

- `fetch`: sends HTTP requests to Spotify Accounts and Spotify Web API.
- `URL`: parses local request URLs and Spotify callback URLs.
- `URLSearchParams`: builds OAuth and token request form data.
- `Buffer`: builds the Spotify Basic Authorization header.

### Browser APIs

- `fetch`: calls `/api/current`.
- `setInterval`: polls the backend for updates.
- `CanvasRenderingContext2D`: renders the LED preview.
- `Image`: loads album cover images for pixelated LED preview rendering.
- DOM APIs: update text, images, styles, and login visibility.

### External Services

- Spotify Accounts API: OAuth login and token exchange.
- Spotify Web API: currently playing and playback state endpoints.

## Why This Design Works for Raspberry Pi 5

- Browser rendering uses hardware-accelerated Chromium when available.
- Server work is light and mostly waits on Spotify network requests.
- Polling interval is configurable.
- No build step is required.
- No native npm packages are required.

