# Documentation Server

## Purpose

The documentation server lets you read the markdown documentation in a browser.

It is local only by default.

## Start the Documentation Server

Run:

```bash
cd /home/sricloud/spotify-display
npm run docs
```

Open:

```text
http://127.0.0.1:8080
```

## Stop the Documentation Server

Press:

```text
Ctrl + C
```

## Change the Documentation Port

Use `DOCS_PORT`:

```bash
DOCS_PORT=8081 npm run docs
```

Open:

```text
http://127.0.0.1:8081
```

## Navigation

The left side of the page lists every markdown file inside `docs/`.

Click a file to open it.

The root page is:

```text
docs/README.md
```

## Documentation Tree

```text
docs/
├── README.md
├── requirements/
│   └── README.md
├── analysis/
│   └── README.md
├── design/
│   └── README.md
├── testing/
│   └── README.md
├── user-documentation/
│   └── README.md
├── hardware-integration/
│   └── README.md
└── documentation-server/
    └── README.md
```

## How the Server Works

The server is implemented in:

```text
src/docs-server.js
```

It uses:

- `node:http` to serve pages.
- `node:fs/promises` to read markdown files.
- `node:path` to safely resolve files.
- A small built-in markdown renderer for headings, paragraphs, lists, links, inline code, bold text, and code blocks.

No npm markdown package is required.

