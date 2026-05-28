# Hardware Integration

## Current Hardware Status

The current app supports:

- HDMI monitor output through browser monitor mode.
- LED browser preview through LED mode.

The current app does not yet directly drive a physical LED matrix.

## Recommended Hardware Path

Build in stages:

- Stage 1: Monitor mode on laptop or Raspberry Pi HDMI.
- Stage 2: LED preview mode in browser.
- Stage 3: Physical LED matrix renderer.
- Stage 4: Autostart service on Raspberry Pi boot.

## Raspberry Pi 5 Monitor Setup

Use a normal monitor connected to the Raspberry Pi HDMI output.

Start the app:

```bash
cd /home/sricloud/spotify-display
npm start -- --monitor --port=3001
```

Start Chromium full-screen:

```bash
chromium-browser --kiosk http://127.0.0.1:3001/monitor
```

## LED Matrix Integration Plan

The app already exposes the data needed by a hardware renderer:

```text
GET http://127.0.0.1:3001/api/current
```

A future LED process can:

- Call `/api/current`.
- Download or cache `track.imageUrl`.
- Resize the image to the LED matrix dimensions.
- Apply brightness and color correction.
- Push pixels to the LED panel.

## Suggested LED Architecture

```text
Spotify Display Node Server
    ↓
/api/current
    ↓
LED renderer process
    ↓
Image resize / crop / color correction
    ↓
LED matrix driver
    ↓
Physical LED panel
```

## Common LED Matrix Choices

### HUB75 RGB Matrix

Common for square album-art displays.

Typical sizes:

- 32x32
- 64x64
- 64x128

Likely software direction:

- Use a dedicated Raspberry Pi RGB matrix driver.
- Add a renderer that reads `/api/current`.
- Keep the existing Node server as the Spotify data source.

### Addressable LED Strip or Panel

Common options:

- WS2812B
- SK6812

These are easier for strips and small custom layouts, but less ideal for high-quality square album art.

## Recommended First Physical Target

For album covers, start with:

```text
64x64 HUB75 RGB LED matrix
```

Why:

- Album art is square.
- 64x64 is enough to recognize covers.
- The current browser LED preview already uses 64x64.

## Power Notes

LED panels can draw much more current than the Raspberry Pi can provide.

General rules:

- Do not power a large LED matrix from the Raspberry Pi 5V pin.
- Use a separate 5V power supply sized for the panel.
- Connect grounds together between the Pi and LED power supply when required by the driver.
- Use short, appropriate-gauge power wires.

## Future Implementation Notes

Add a new hardware renderer without changing Spotify OAuth:

```text
src/
├── spotify.js
├── server.js
└── hardware/
    ├── led-renderer.js
    ├── image-cache.js
    └── matrix-driver.js
```

Possible renderer responsibilities:

- Poll `/api/current`.
- Skip rendering if the track ID has not changed.
- Cache album art locally.
- Resize center-cropped image to physical matrix size.
- Apply brightness limit.
- Send RGB pixels to the driver.

## Raspberry Pi Autostart Plan

Later, run the app as a system service.

Example service name:

```text
spotify-display.service
```

The service should:

- Start after network is online.
- Run from `/home/sricloud/spotify-display`.
- Execute `npm start -- --monitor --port=3001` or the future LED command.
- Restart on failure.

