# Spotify Display Documentation

This documentation is organized as a project tree. Start here, then open the section that matches what you need.

## Documentation Tree

- [Requirements](requirements/README.md)
- [Analysis](analysis/README.md)
- [Design](design/README.md)
- [Testing](testing/README.md)
- [User Documentation](user-documentation/README.md)
- [Hardware Integration](hardware-integration/README.md)
- [Documentation Server](documentation-server/README.md)

## Project Tree

```text
spotify-display/
├── docs/
│   ├── requirements/
│   ├── analysis/
│   ├── design/
│   ├── testing/
│   ├── user-documentation/
│   ├── hardware-integration/
│   └── documentation-server/
├── public/
│   ├── index.html
│   ├── monitor.html
│   ├── led.html
│   ├── scripts/
│   └── styles/
├── src/
│   ├── cli.js
│   ├── config.js
│   ├── docs-server.js
│   ├── server.js
│   └── spotify.js
├── data/
├── .env
├── .env.example
├── package.json
└── README.md
```

## What This App Does

Spotify Display connects to your Spotify account, asks Spotify what track is currently playing, and shows the album cover.

It has two display modes:

- Monitor mode: shows album art and track information on a normal browser window or HDMI monitor.
- LED mode: shows a pixelated 64x64 browser preview that is shaped like a future LED matrix output.

The current version is optimized for Raspberry Pi 5 by keeping the runtime simple:

- No required npm packages.
- Uses Node.js built-in APIs.
- Uses a browser for display output.
- Polls Spotify at a controlled interval instead of constantly requesting updates.

