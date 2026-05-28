# User Documentation

## What You Need

- A Spotify account.
- A Spotify Developer app.
- Node.js 20 or newer.
- A browser.
- This project folder:

  ```text
  /home/sricloud/spotify-display
  ```

## First-Time Setup

### 1. Create a Spotify App

Open:

```text
https://developer.spotify.com/dashboard
```

Create an app with:

```text
App name: spotify-display
App description: Raspberry Pi Spotify album cover display
Redirect URI: http://127.0.0.1:3001/callback
API/SDK: Web API
```

Copy:

- Client ID
- Client Secret

### 2. Configure `.env`

Open a terminal:

```bash
cd /home/sricloud/spotify-display
cp .env.example .env
nano .env
```

Use this shape:

```env
SPOTIFY_CLIENT_ID=your_32_character_client_id
SPOTIFY_CLIENT_SECRET=your_32_character_client_secret
SPOTIFY_REDIRECT_URI=http://127.0.0.1:3001/callback
PORT=3001
HOST=127.0.0.1
POLL_INTERVAL_MS=5000
```

Save:

```text
Ctrl + O
Enter
Ctrl + X
```

## Start the App

Interactive mode:

```bash
npm start
```

The app asks:

```text
Choose display mode:
1) monitor
2) led
```

Type `1` for monitor or `2` for LED preview.

Direct monitor mode:

```bash
npm start -- --monitor --port=3001
```

Direct LED preview mode:

```bash
npm start -- --led --port=3001
```

## Open the App

Monitor:

```text
http://127.0.0.1:3001/monitor
```

LED preview:

```text
http://127.0.0.1:3001/led
```

Launcher page:

```text
http://127.0.0.1:3001
```

## Connect Spotify

1. Open monitor mode.
2. Click `Connect Spotify`.
3. Log in to Spotify.
4. Approve access.
5. Start playing music on Spotify.

The album art should appear on the display page.

## Run on Raspberry Pi Monitor

Start the app:

```bash
cd /home/sricloud/spotify-display
npm start -- --monitor --port=3001
```

Open Chromium in kiosk mode:

```bash
chromium-browser --kiosk http://127.0.0.1:3001/monitor
```

## Stop the App

Go to the terminal where the app is running and press:

```text
Ctrl + C
```

## Common Problems

### Spotify Says Client ID Is Invalid

Your `SPOTIFY_CLIENT_ID` is wrong.

Check:

- It is the Client ID, not the app name.
- It has no spaces.
- It is 32 characters.
- It came from the same Spotify app that has your redirect URI.

### Redirect URI Error

The Spotify dashboard redirect URI must exactly match `.env`.

If `.env` says:

```env
SPOTIFY_REDIRECT_URI=http://127.0.0.1:3001/callback
```

Spotify dashboard must also have:

```text
http://127.0.0.1:3001/callback
```

### No Track Appears

Check:

- Spotify is playing on your account.
- You approved the right Spotify account.
- The app terminal is still running.
- Open `/api/current` and see whether an error appears.

