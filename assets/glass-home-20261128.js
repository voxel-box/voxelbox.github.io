const stage = document.querySelector("[data-home-motion]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (stage) {
  let pointer = null;
  let frame = 0;

  const render = () => {
    frame = 0;
    const bounds = stage.getBoundingClientRect();
    const shiftX = pointer ? (pointer.x - bounds.left) / bounds.width - .5 : 0;
    const shiftY = pointer ? (pointer.y - bounds.top) / bounds.height - .5 : 0;
    const progress = Math.min(1, Math.max(0, -bounds.top / bounds.height));
    stage.style.setProperty("--gh-x", String(shiftX * 44) + "px");
    stage.style.setProperty("--gh-y", String(shiftY * 32) + "px");
    stage.style.setProperty("--gh-scroll", String(progress * 35) + "px");
  };

  const schedule = () => {
    if (!frame && !reducedMotion.matches) frame = window.requestAnimationFrame(render);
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
      if (!reducedMotion.matches) entry.target.setAttribute("data-gh-revealed", "");
      reveal.unobserve(entry.target);
    }
  }, {threshold: .12});

  document.querySelectorAll(".gh-project, .gh-index a, .gh-worlds, .gh-lab-chart").forEach((panel) => {
    reveal.observe(panel);
  });
}
