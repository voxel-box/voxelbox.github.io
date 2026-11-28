const stage = document.querySelector("[data-home-motion]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const key = "voxelbox-glass-motion";
const button = document.querySelector(".gh-motion");
let paused = false;
try { paused = localStorage.getItem(key) === "paused"; }
catch { /* Motion can still be managed on this page. */ }

function motionAllowed() { return !paused && !reducedMotion.matches; }
function syncMotion() {
  document.body.toggleAttribute("data-glass-paused", !motionAllowed());
  if (button) {
    button.hidden = reducedMotion.matches;
    button.textContent = paused ? "Play motion" : "Pause motion";
  }
}
button?.addEventListener("click", () => {
  paused = !paused;
  try { localStorage.setItem(key, paused ? "paused" : "on"); }
  catch { /* Motion can still be managed on this page. */ }
  syncMotion();
});
reducedMotion.addEventListener("change", syncMotion);
syncMotion();

if (stage) {
  let pointer = null;
  let frame = 0;

  const render = () => {
    frame = 0;
    const bounds = stage.getBoundingClientRect();
    const shiftX = pointer ? (pointer.x - bounds.left) / bounds.width - .5 : 0;
    const shiftY = pointer ? (pointer.y - bounds.top) / bounds.height - .5 : 0;
    const progress = Math.min(1, Math.max(0, -bounds.top / bounds.height));
    stage.style.setProperty("--gh-x", String(shiftX * 96) + "px");
    stage.style.setProperty("--gh-y", String(shiftY * 65) + "px");
    stage.style.setProperty("--gh-scroll", String(progress * 90) + "px");
  };

  const schedule = () => {
    if (!frame && motionAllowed()) frame = window.requestAnimationFrame(render);
  };

  stage.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    pointer = {x: event.clientX, y: event.clientY};
    schedule();
  }, {passive: true});

  stage.addEventListener("pointerleave", () => {
    pointer = null;
    schedule();
  }, {passive: true});

  window.addEventListener("scroll", schedule, {passive: true});
  window.addEventListener("resize", schedule, {passive: true});
  reducedMotion.addEventListener("change", () => {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    for (const property of ["--gh-x", "--gh-y", "--gh-scroll"]) {
      stage.style.removeProperty(property);
    }
  });
}

if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (motionAllowed()) entry.target.setAttribute("data-gh-revealed", "");
      reveal.unobserve(entry.target);
    }
  }, {threshold: .12});

  document.querySelectorAll(".gh-project, .gh-index a, .gh-worlds, .gh-lab-chart, .gh-server-grid > a, .gh-next").forEach((panel) => {
    reveal.observe(panel);
  });
}
