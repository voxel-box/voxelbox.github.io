const home = document.querySelector(".glass-home");
const stage = home?.querySelector("[data-home-motion]");
const button = home?.querySelector(".gh-motion");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const storageKey = "voxelbox-glass-motion";

const chapters = [
  ["design", "gallery"],
  ["systems", "systems"],
  ["worlds", "worlds"],
  ["server-showcase", "servers"],
  ["quantum-lab", "lab"],
  ["possibility", "contact"]
].flatMap(([id, scene]) => {
  const element = document.getElementById(id);
  if (!element || !home?.contains(element)) return [];
  element.dataset.ghScrollScene = scene;
  return [{element, opening: null, travel: null}];
});

let paused = false;
let frame = 0;
let pointer = null;

function restorePreference() {
  try {
    paused = localStorage.getItem(storageKey) === "paused";
  } catch {
    /* The controls also work when storage is unavailable. */
  }
}

const clamp = value => Math.min(1, Math.max(0, value));
const motionAllowed = () => !paused && !reducedMotion.matches;

function render() {
  frame = 0;
  if (!motionAllowed()) return;

  const viewport = window.innerHeight;
  const heroBounds = stage?.getBoundingClientRect();
  const measurements = chapters.map(chapter => chapter.element.getBoundingClientRect());

  if (stage && heroBounds?.height && heroBounds.width) {
    const x = pointer ? clamp((pointer.x - heroBounds.left) / heroBounds.width) - .5 : 0;
    const y = pointer ? clamp((pointer.y - heroBounds.top) / heroBounds.height) - .5 : 0;
    const exit = clamp(-heroBounds.top / heroBounds.height);
    stage.style.setProperty("--gh-x", x * 96 + "px");
    stage.style.setProperty("--gh-y", y * 65 + "px");
    stage.style.setProperty("--gh-scroll", exit * 90 + "px");
    stage.style.setProperty("--gh-turn", x * 7 + "deg");
  }

  measurements.forEach((bounds, index) => {
    const chapter = chapters[index];
    const range = Math.max(150, Math.min(viewport * .56, bounds.height * .72));
    const opening = clamp((viewport * .91 - bounds.top) / range).toFixed(3);
    const travel = clamp((viewport - bounds.top) / (viewport + bounds.height)).toFixed(3);

    if (opening !== chapter.opening) {
      chapter.opening = opening;
      chapter.element.style.setProperty("--gh-opening", opening);
    }
    if (travel !== chapter.travel) {
      chapter.travel = travel;
      chapter.element.style.setProperty("--gh-travel", travel);
    }
  });
}

function schedule() {
  if (!frame && motionAllowed()) frame = requestAnimationFrame(render);
}

function syncMotion() {
  const active = motionAllowed();
  document.body.toggleAttribute("data-glass-paused", !active);
  home?.toggleAttribute("data-gh-motion-active", active);
  if (button) {
    button.hidden = reducedMotion.matches;
    button.textContent = paused ? "Play motion" : "Pause motion";
  }
  if (active) {
    schedule();
  } else {
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    for (const property of ["--gh-x", "--gh-y", "--gh-scroll", "--gh-turn"]) {
      stage?.style.removeProperty(property);
    }
  }
  dispatchEvent(new Event("voxelbox-motion-change"));
}

if (home) {
  button?.addEventListener("click", () => {
    paused = !paused;
    try {
      localStorage.setItem(storageKey, paused ? "paused" : "on");
    } catch {
      /* The current page still retains the preference. */
    }
    syncMotion();
  });

  stage?.addEventListener("pointermove", event => {
    if (!motionAllowed() || event.pointerType !== "mouse") return;
    pointer = {x: event.clientX, y: event.clientY};
    schedule();
  }, {passive: true});
  stage?.addEventListener("pointerleave", () => {
    pointer = null;
    schedule();
  }, {passive: true});

  addEventListener("scroll", schedule, {passive: true});
  addEventListener("resize", schedule, {passive: true});
  addEventListener("load", schedule, {once: true});
  document.fonts?.ready.then(schedule);
  addEventListener("storage", event => {
    if (event.key !== storageKey && event.key !== null) return;
    paused = event.newValue === "paused";
    syncMotion();
  });
  addEventListener("pageshow", event => {
    if (!event.persisted) return;
    restorePreference();
    syncMotion();
  });
  reducedMotion.addEventListener("change", syncMotion);
  restorePreference();
  syncMotion();
}
