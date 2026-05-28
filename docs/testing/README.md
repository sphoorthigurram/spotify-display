# Testing

## Current Automated Check

Run:

```bash
npm run check
```

This validates JavaScript syntax for:

- `src/cli.js`
- `src/server.js`
- `src/spotify.js`
- `src/docs-server.js`

## Manual App Test

1. Start the app:

   ```bash
   npm start -- --monitor --port=3001
   ```

2. Open:

   ```text
   http://127.0.0.1:3001/monitor
   ```

3. Confirm the page loads.

4. Click `Connect Spotify`.

5. Approve Spotify access.

6. Play a song on Spotify.

7. Confirm the album cover, track title, artist, and progress bar update.

## Manual LED Preview Test

1. Start the app:

   ```bash
   npm start -- --led --port=3001
   ```

2. Open:

   ```text
   http://127.0.0.1:3001/led
   ```

3. Play a song on Spotify.

4. Confirm the square preview updates with pixelated album art.

## Documentation Server Test

1. Run:

   ```bash
   npm run docs
   ```

2. Open:

   ```text
   http://127.0.0.1:8080
   ```

3. Confirm the navigation menu lists all markdown files.

4. Click each major section.

## API Smoke Test

With the app running:

```bash
curl http://127.0.0.1:3001/api/current
```

Expected before Spotify login:

```json
{"error":"Spotify is not connected","needsLogin":true}
```

Expected after Spotify login:

```json
{
  "pollIntervalMs": 5000,
  "updatedAt": "...",
  "isPlaying": true,
  "progressMs": 12345,
  "track": {
    "name": "...",
    "artists": "...",
    "imageUrl": "..."
  }
}
```

## Known Test Gaps

- No automated browser tests yet.
- No mocked Spotify API tests yet.
- No physical LED panel test yet.
- No long-running Raspberry Pi service test yet.

