import { startPolling } from "./api.js";

const els = {
  display: document.querySelector("#display"),
  backdrop: document.querySelector("#backdrop"),
  cover: document.querySelector("#cover"),
  state: document.querySelector("#state"),
  track: document.querySelector("#track"),
  artist: document.querySelector("#artist"),
  progress: document.querySelector("#progress"),
  login: document.querySelector("#login")
};

let currentImage = "";

function render(payload) {
  els.login.classList.add("hidden");

  if (!payload.track) {
    els.display.classList.add("idle");
    els.cover.removeAttribute("src");
    els.backdrop.style.backgroundImage = "";
    els.state.textContent = "Spotify is idle";
    els.track.textContent = "No track playing";
    els.artist.textContent = "";
    els.progress.style.width = "0%";
    return;
  }

  els.display.classList.remove("idle");
  els.state.textContent = payload.isPlaying ? "Now playing" : "Paused";
  els.track.textContent = payload.track.name;
  els.artist.textContent = payload.track.artists;
  const progress = payload.track.durationMs
    ? Math.min(100, (payload.progressMs / payload.track.durationMs) * 100)
    : 0;
  els.progress.style.width = `${progress}%`;

  if (payload.track.imageUrl && payload.track.imageUrl !== currentImage) {
    currentImage = payload.track.imageUrl;
    els.cover.src = currentImage;
    els.backdrop.style.backgroundImage = `url("${currentImage}")`;
  }
}

function renderError(error) {
  els.state.textContent = error.needsLogin ? "Spotify is not connected" : "Spotify unavailable";
  els.track.textContent = error.message;
  els.artist.textContent = "";
  els.progress.style.width = "0%";
  els.login.classList.toggle("hidden", !error.needsLogin);
}

startPolling(render, renderError);

