export async function fetchCurrentTrack() {
  const response = await fetch("/api/current", { cache: "no-store" });
  const payload = await response.json();
  if (!response.ok) {
    const error = new Error(payload.error || "Unable to fetch Spotify track");
    error.needsLogin = Boolean(payload.needsLogin);
    throw error;
  }
  return payload;
}

export function startPolling(render, renderError) {
  let intervalId = null;

  async function tick() {
    try {
      const payload = await fetchCurrentTrack();
      render(payload);
      const delay = Math.max(payload.pollIntervalMs || 5000, 3000);
      if (!intervalId) intervalId = setInterval(tick, delay);
    } catch (error) {
      renderError(error);
      if (!intervalId) intervalId = setInterval(tick, 8000);
    }
  }

  tick();
}

