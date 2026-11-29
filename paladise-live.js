/* Paladise player count, leaderboard, and bases on the Palworld server page. */
(function () {
  "use strict";

  const feed = "https://demos.voxelbox.org/api/paladise";
  const refreshInterval = 60_000;
  const maxAge = 180_000;
  const futureSkew = 30_000;
  const players = document.getElementById("pl-players");
  const playersDetail = document.getElementById("pl-players-sub");
  const leaderboard = document.getElementById("pl-top");
  const bases = document.getElementById("pl-bases");

  function setText(element, value) {
    if (element && element.textContent !== value) element.textContent = value;
  }

  function renderLeaderboard(data) {
    if (!leaderboard) return;

    const rows = Array.isArray(data) ? data.slice(0, 3) : [];
    const labels = rows.map(row => row.name + ": " + row.hours + " h");
    if (!labels.length) labels.push({ text: "Tracking has just started" });

    leaderboard.replaceChildren(...labels.map(label => {
      const item = document.createElement("li");
      item.textContent = label.text;
      return item;
    }));
  

  function render(data) {
    const server = data?.server;
    const age = Date.now() - Date.parse(data?.generated_at);
    if (!Number.isFinite(age) || age > maxAge || age < -futureSkew || typeof server?.online !== "boolean") {
      throw new Error("Paladise live data is unavailable");
    }

    if (server.online) {
      const hasCount = Number.isInteger(server.players) && server.players >= 0;
      const hasCapacity = Number.isInteger(server.max) && server.max > 0;
      const count = hasCount ? String(server.players) : "";
      const capacity = hasCount && hasCapacity ? "/" + server.max : "";
      setText(players, count ? count + capacity + " online" : "Online");
      setText(playersDetail, hasCount ? "Cross-platform tamers playing right now" : "Player count unavailable");
    } else {
      setText(players, "Offline");
      setText(playersDetail, "The game server is currently offline.");
    }

    renderLeaderboard(data.leaderboard?.all_time);
    const baseCount = Array.isArray(data.bases) ? data.bases.length : 0;
    setText(bases, baseCount ? baseCount + " base" + (baseCount === 1 ? "" : "s") + " shared" : "Be the first to share one");
  }

  async function refresh() {
    try {
      const response = await fetch(feed, { cache: "no-store", signal: AbortSignal.timeout(8_000) });
      if (!response.ok) throw new Error("Paladise feed request failed");
      render(await response.json());
    } catch {
      setText(players, "Status unavailable");
      setText(playersDetail, "See paladise.org for live details.");
      leaderboard?.replaceChildren();
      setText(bases, "See paladise.org");
    } finally {
      setTimeout(refresh, refreshInterval);
    }
  }

  refresh();
})();
