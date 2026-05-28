import { startPolling } from "./api.js";

const canvas = document.querySelector("#matrix");
const ctx = canvas.getContext("2d", { willReadFrequently: true });
const offscreen = document.createElement("canvas");
const offscreenCtx = offscreen.getContext("2d", { willReadFrequently: true });
const image = new Image();

const els = {
  state: document.querySelector("#state"),
  track: document.querySelector("#track"),
  artist: document.querySelector("#artist"),
  login: document.querySelector("#login")
};

let currentImage = "";

function drawIdle() {
  ctx.fillStyle = "#050608";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#1db954";
  ctx.fillRect(14, 14, 36, 36);
  ctx.fillStyle = "#050608";
  ctx.fillRect(20, 20, 24, 24);
}

function drawCover(src) {
  if (!src) {
    drawIdle();
    return;
  }

  if (src !== currentImage) {
    currentImage = src;
    image.crossOrigin = "anonymous";
    image.src = src;
  }

  if (!image.complete) return;

  offscreen.width = canvas.width;
  offscreen.height = canvas.height;
  const size = Math.min(image.naturalWidth, image.naturalHeight);
  const sx = (image.naturalWidth - size) / 2;
  const sy = (image.naturalHeight - size) / 2;
  offscreenCtx.drawImage(image, sx, sy, size, size, 0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(offscreen, 0, 0);
}

image.addEventListener("load", () => drawCover(currentImage));
image.addEventListener("error", drawIdle);

function render(payload) {
  els.login.classList.add("hidden");
  if (!payload.track) {
    els.state.textContent = "Spotify is idle";
    els.track.textContent = "No track playing";
    els.artist.textContent = "";
    drawIdle();
    return;
  }

  els.state.textContent = payload.isPlaying ? "Now playing" : "Paused";
  els.track.textContent = payload.track.name;
  els.artist.textContent = payload.track.artists;
  drawCover(payload.track.imageUrl);
}

function renderError(error) {
  els.state.textContent = error.needsLogin ? "Spotify is not connected" : "Spotify unavailable";
  els.track.textContent = error.message;
  els.artist.textContent = "";
  els.login.classList.toggle("hidden", !error.needsLogin);
  drawIdle();
}

drawIdle();
startPolling(render, renderError);

