# Spotify Display

A Raspberry Pi 5 friendly Spotify album-art display. It can run in monitor mode now and includes an LED mode shell/emulator so a matrix renderer can be added later without changing the Spotify API code.

## Documentation

Full project documentation is organized in [docs/README.md](/home/sricloud/spotify-display/docs/README.md).

Start the local markdown documentation server:

```bash
npm run docs
```

Then open:

```text
http://127.0.0.1:8080
```

## Setup

1. Create a Spotify app at <https://developer.spotify.com/dashboard>.
2. Add this redirect URI to the Spotify app:

   ```text
   http://127.0.0.1:3000/callback
   ```

3. Copy `.env.example` to `.env` and fill in `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`.
4. Start the app:

   ```bash
   npm start
   ```

5. Pick `monitor` or `led` from the startup prompt.
6. Open the printed URL and click "Connect Spotify" the first time.

## Modes

- Monitor: full-screen browser display for a normal HDMI display.
- LED: browser-based LED preview today, using the same current-track endpoint that a hardware LED driver will use later.

## Raspberry Pi 5 Notes

- Use Node 20 or newer.
- Keep `HOST=127.0.0.1` for local monitor testing. Use `HOST=0.0.0.0` only when another device needs to reach the Pi over the network.
- Run Chromium in kiosk mode for monitor testing:

  ```bash
  chromium-browser --kiosk http://127.0.0.1:3000/monitor
  ```

- Keep `POLL_INTERVAL_MS` at 5000ms or higher to avoid unnecessary Spotify API calls.
