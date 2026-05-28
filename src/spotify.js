import crypto from "node:crypto";
import fs from "node:fs/promises";
import { config } from "./config.js";

const AUTH_URL = "https://accounts.spotify.com/authorize";
const TOKEN_URL = "https://accounts.spotify.com/api/token";
const CURRENTLY_PLAYING_URL = "https://api.spotify.com/v1/me/player/currently-playing";
const PLAYBACK_STATE_URL = "https://api.spotify.com/v1/me/player";
const SCOPES = ["user-read-currently-playing", "user-read-playback-state"];

let oauthState = null;

async function ensureDataDir() {
  await fs.mkdir(config.paths.dataDir, { recursive: true });
}

async function readToken() {
  try {
    return JSON.parse(await fs.readFile(config.paths.tokenFile, "utf8"));
  } catch {
    return null;
  }
}

async function writeToken(token) {
  await ensureDataDir();
  await fs.writeFile(config.paths.tokenFile, JSON.stringify(token, null, 2));
}

function requireCredentials() {
  if (!config.spotify.clientId || !config.spotify.clientSecret) {
    const error = new Error("Missing SPOTIFY_CLIENT_ID or SPOTIFY_CLIENT_SECRET in .env");
    error.statusCode = 500;
    throw error;
  }

  if (!/^[a-f0-9]{32}$/i.test(config.spotify.clientId)) {
    const error = new Error("SPOTIFY_CLIENT_ID must be the 32-character Client ID from your Spotify app settings");
    error.statusCode = 500;
    throw error;
  }

  if (!/^[a-f0-9]{32}$/i.test(config.spotify.clientSecret)) {
    const error = new Error("SPOTIFY_CLIENT_SECRET must be the 32-character Client Secret from your Spotify app settings");
    error.statusCode = 500;
    throw error;
  }
}

function basicAuthHeader() {
  const raw = `${config.spotify.clientId}:${config.spotify.clientSecret}`;
  return `Basic ${Buffer.from(raw).toString("base64")}`;
}

async function tokenRequest(body) {
  requireCredentials();
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {
      "Authorization": basicAuthHeader(),
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error_description || payload.error || "Spotify token request failed");
    error.statusCode = response.status;
    throw error;
  }

  return payload;
}

function normalizeToken(payload, previous = {}) {
  return {
    access_token: payload.access_token,
    refresh_token: payload.refresh_token || previous.refresh_token,
    token_type: payload.token_type,
    scope: payload.scope,
    expires_at: Date.now() + payload.expires_in * 1000
  };
}

export function getLoginUrl() {
  requireCredentials();
  oauthState = crypto.randomBytes(16).toString("hex");
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.spotify.clientId,
    scope: SCOPES.join(" "),
    redirect_uri: config.spotify.redirectUri,
    state: oauthState
  });
  return `${AUTH_URL}?${params}`;
}

export async function handleCallback(url) {
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const spotifyError = url.searchParams.get("error");

  if (spotifyError) {
    const error = new Error(spotifyError);
    error.statusCode = 400;
    throw error;
  }

  if (!code || !state || state !== oauthState) {
    const error = new Error("Invalid Spotify callback state");
    error.statusCode = 400;
    throw error;
  }

  const payload = await tokenRequest(new URLSearchParams({
    grant_type: "authorization_code",
    code,
    redirect_uri: config.spotify.redirectUri
  }));

  await writeToken(normalizeToken(payload));
}

async function getAccessToken() {
  const token = await readToken();
  if (!token?.access_token) {
    const error = new Error("Spotify is not connected");
    error.statusCode = 401;
    throw error;
  }

  if (Date.now() < token.expires_at - 60_000) {
    return token.access_token;
  }

  if (!token.refresh_token) {
    const error = new Error("Spotify token is expired and has no refresh token");
    error.statusCode = 401;
    throw error;
  }

  const payload = await tokenRequest(new URLSearchParams({
    grant_type: "refresh_token",
    refresh_token: token.refresh_token
  }));
  const refreshed = normalizeToken(payload, token);
  await writeToken(refreshed);
  return refreshed.access_token;
}

async function spotifyGet(url) {
  const accessToken = await getAccessToken();
  const response = await fetch(url, {
    headers: { "Authorization": `Bearer ${accessToken}` }
  });

  if (response.status === 204) return null;
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(payload?.error?.message || "Spotify API request failed");
    error.statusCode = response.status;
    throw error;
  }

  return payload;
}

export async function getCurrentTrack() {
  const current = await spotifyGet(CURRENTLY_PLAYING_URL);
  if (!current?.item) {
    const playback = await spotifyGet(PLAYBACK_STATE_URL).catch(() => null);
    if (!playback?.item) return { isPlaying: false, track: null };
    return formatTrack(playback.item, playback.is_playing, playback.progress_ms);
  }

  return formatTrack(current.item, current.is_playing, current.progress_ms);
}

function formatTrack(item, isPlaying, progressMs) {
  const album = item.album || {};
  const image = [...(album.images || [])].sort((a, b) => b.width - a.width)[0] || null;

  return {
    isPlaying: Boolean(isPlaying),
    progressMs: progressMs || 0,
    track: {
      id: item.id,
      name: item.name,
      artists: (item.artists || []).map((artist) => artist.name).join(", "),
      album: album.name || "",
      durationMs: item.duration_ms || 0,
      imageUrl: image?.url || "",
      imageWidth: image?.width || 0,
      imageHeight: image?.height || 0
    }
  };
}
