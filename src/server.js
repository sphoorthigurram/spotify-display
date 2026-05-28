import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "./config.js";
import { getCurrentTrack, getLoginUrl, handleCallback } from "./spotify.js";

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml"
};

function send(res, statusCode, body, headers = {}) {
  res.writeHead(statusCode, {
    "Content-Type": "text/plain; charset=utf-8",
    ...headers
  });
  res.end(body);
}

function sendJson(res, statusCode, body) {
  send(res, statusCode, JSON.stringify(body), {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
}

function redirect(res, location) {
  res.writeHead(302, { Location: location });
  res.end();
}

async function serveStatic(reqUrl, res) {
  const aliases = new Map([
    ["/", "/index.html"],
    ["/monitor", "/monitor.html"],
    ["/led", "/led.html"]
  ]);
  const pathname = aliases.get(reqUrl.pathname) || reqUrl.pathname;
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(config.paths.publicDir, safePath);

  if (!filePath.startsWith(config.paths.publicDir)) {
    send(res, 403, "Forbidden");
    return;
  }

  try {
    const body = await fs.readFile(filePath);
    send(res, 200, body, {
      "Content-Type": MIME_TYPES[path.extname(filePath)] || "application/octet-stream",
      "Cache-Control": "public, max-age=60"
    });
  } catch {
    send(res, 404, "Not found");
  }
}

async function route(req, res) {
  const reqUrl = new URL(req.url, `http://${req.headers.host}`);

  try {
    if (reqUrl.pathname === "/login") {
      redirect(res, getLoginUrl());
      return;
    }

    if (reqUrl.pathname === "/callback") {
      await handleCallback(reqUrl);
      redirect(res, "/monitor");
      return;
    }

    if (reqUrl.pathname === "/api/current") {
      sendJson(res, 200, {
        pollIntervalMs: config.pollIntervalMs,
        updatedAt: new Date().toISOString(),
        ...(await getCurrentTrack())
      });
      return;
    }

    await serveStatic(reqUrl, res);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    sendJson(res, statusCode, {
      error: error.message || "Unexpected server error",
      needsLogin: statusCode === 401
    });
  }
}

export function createServer() {
  return http.createServer(route);
}

export function startServer(port = config.port, host = config.host) {
  const server = createServer();
  server.on("error", (error) => {
    console.error(`Unable to start server on ${host}:${port}: ${error.message}`);
    process.exitCode = 1;
  });
  server.listen(port, host, () => {
    const local = `http://127.0.0.1:${port}`;
    const bound = `http://${host}:${port}`;
    console.log(`Spotify Display is running at ${host === "127.0.0.1" ? local : bound}`);
    console.log(`Monitor mode: ${local}/monitor`);
    console.log(`LED preview:  ${local}/led`);
  });
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startServer();
}
