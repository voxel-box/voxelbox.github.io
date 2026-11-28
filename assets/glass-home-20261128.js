const home = document.querySelector(".glass-home");
const stage = home?.querySelector("[data-home-motion]");
const button = home?.querySelector(".gh-motion");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const storageKey = "voxelbox-glass-motion";
const prism = stage?.querySelector("[data-project-prism]");
const prismTabs = [...(prism?.querySelectorAll("[data-prism-tabs] a") ?? [])];
const prismPanels = [...(prism?.querySelectorAll("[data-prism-panel]") ?? [])];
const gameplay = prism?.querySelector(".gh-prism-gameplay");
const watchGameplay = prism?.querySelector(".gh-prism-watch");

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
let selectedProject = -1;
let projectChosen = false;

function restorePreference() {
  try {
    paused = localStorage.getItem(storageKey) === "paused";
  } catch {
    /* The controls also work when storage is unavailable. */
  }
}

const clamp = value => Math.min(1, Math.max(0, value));
const motionAllowed = () => !paused && !reducedMotion.matches;

function stopGameplay(restoreFocus = false) {
  if (!gameplay || gameplay.hidden) return;
  const hadFocus = gameplay === document.activeElement;
  gameplay.pause();
  gameplay.hidden = true;
  watchGameplay.hidden = false;
  if (restoreFocus && hadFocus) watchGameplay.focus({preventScroll: true});
}

function setupGameplay() {
  if (!watchGameplay || !gameplay?.canPlayType("video/webm")) return;
  const still = gameplay.closest(".gh-prism-shot")?.querySelector("img");
  watchGameplay.hidden = false;
  watchGameplay.addEventListener("click", () => {
    if (still?.currentSrc) gameplay.poster = still.currentSrc;
    gameplay.hidden = false;
    watchGameplay.hidden = true;
    if (gameplay.readyState) gameplay.currentTime = 0;
    gameplay.focus({preventScroll: true});
    gameplay.play().catch(() => stopGameplay(true));
  });
  gameplay.addEventListener("ended", () => stopGameplay(true));
}

function showProject(index) {
  if (!prismPanels[index] || selectedProject === index) return;
  stopGameplay();
  selectedProject = index;
  prism.dataset.prismProject = prismPanels[index].id;
  prismPanels.forEach((panel, position) => {
    const active = position === index;
    panel.hidden = !active;
    prismTabs[position].setAttribute("aria-selected", String(active));
    prismTabs[position].tabIndex = active ? 0 : -1;
  });
}

function chooseProject(index) {
  projectChosen = true;
  prism.setAttribute("data-prism-manual", "");
  showProject(index);
}

function setupPrism() {
  if (!prismTabs.length || prismTabs.length !== prismPanels.length) return;
  const tabList = prism.querySelector("[data-prism-tabs]");
  tabList.setAttribute("role", "tablist");
  prismTabs.forEach((tab, index) => {
    const panel = prismPanels[index];
    tab.id = panel.id + "-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;
    tab.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      chooseProject(index);
    });
  });

  tabList.addEventListener("keydown", event => {
    const current = prismTabs.indexOf(event.target);
    if (current < 0) return;
    const last = prismTabs.length - 1;
    const next = {
      ArrowLeft: current === 0 ? last : current - 1,
      ArrowRight: current === last ? 0 : current + 1,
      Home: 0,
      End: last,
      " ": current
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    chooseProject(next);
    prismTabs[next].focus({preventScroll: true});
  });

  function chooseFromFragment() {
    const index = prismPanels.findIndex(panel => "#" + panel.id === location.hash);
    if (index < 0) return;
    chooseProject(index);
  }

  chooseFromFragment();
  if (selectedProject < 0) showProject(0);
  prism.setAttribute("data-prism-ready", "");
  addEventListener("hashchange", chooseFromFragment);
  setupGameplay();
}

function render() {
  frame = 0;
  if (!motionAllowed()) return;

  const viewport = window.innerHeight;
  const heroBounds = stage?.getBoundingClientRect();
  const autoSwitch = selectedProject >= 0 && !projectChosen
    && (!gameplay || gameplay.hidden) && !prism.contains(document.activeElement);
  const shot = autoSwitch ? prismPanels[selectedProject].querySelector(".gh-prism-shot") : null;
  const shotBottom = shot?.getBoundingClientRect().bottom;
  const measurements = chapters.map(chapter => chapter.element.getBoundingClientRect());

  if (stage && heroBounds?.height && heroBounds.width) {
    const x = pointer ? clamp((pointer.x - heroBounds.left) / heroBounds.width) - .5 : 0;
    const y = pointer ? clamp((pointer.y - heroBounds.top) / heroBounds.height) - .5 : 0;
    const exit = clamp(-heroBounds.top / heroBounds.height);
    stage.style.setProperty("--gh-x", x * 96 + "px");
    stage.style.setProperty("--gh-y", y * 65 + "px");
    stage.style.setProperty("--gh-scroll", exit * 90 + "px");
    stage.style.setProperty("--gh-turn", x * 7 + "deg");
    if (shotBottom !== undefined) {
      const interval = Math.min(122, Math.max(84, viewport * .13));
      const revealDistance = viewport * .94 - shotBottom;
      const distance = Math.max(0, Math.min(-heroBounds.top, revealDistance));
      showProject(Math.min(prismPanels.length - 1, Math.floor(distance / interval)));
    }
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
    stopGameplay();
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
  setupPrism();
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
