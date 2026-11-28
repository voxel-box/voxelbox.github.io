const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const preferenceKey = "voxelbox-glass-motion";

function motionAllowed() {
  if (reduced.matches || document.body?.hasAttribute("data-glass-paused")) return false;
  try { return localStorage.getItem(preferenceKey) !== "paused"; }
  catch { return true; }
}

let routeTransition;
for (const event of ["pageswap", "pagereveal"]) {
  addEventListener(event, ({viewTransition}) => {
    routeTransition = viewTransition;
    if (!motionAllowed()) viewTransition?.skipTransition();
  });
}

function init() {
  const {body} = document;
  if (!body?.hasAttribute("data-flagship")) return;
  const sync = () => {
    const playing = motionAllowed();
    body.toggleAttribute("data-site-motion", playing);
    if (!playing) routeTransition?.skipTransition();
  };
  sync();
  addEventListener("voxelbox-motion-change", sync);
  addEventListener("pageshow", sync);
  reduced.addEventListener("change", sync);

  if (!("IntersectionObserver" in window)) return;
  const observed = new WeakSet();
  const chapters = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      chapters.unobserve(target);
      if (motionAllowed()) target.setAttribute("data-motion-arrived", "");
    }
  }, {threshold: .28});

  function watch(container, selector, addAccent = false) {
    container.querySelectorAll(selector).forEach((target, index) => {
      if (observed.has(target)) return;
      observed.add(target);
      if (addAccent) {
        const accent = document.createElement("span");
        accent.className = "motion-heading-accent";
        accent.setAttribute("aria-hidden", "true");
        target.dataset.motionHeading = index % 2 ? "return" : "forward";
        target.append(accent);
      }
      chapters.observe(target);
    });
  }

  const main = document.querySelector("main");
  if (main) {
    watch(main, "h2:not(:is(.faq-item *, details *, [hidden] *))", true);
    watch(main, ".ld-steps li, .server-live-panel");
    const dynamicArticle = main.querySelector("[data-cs-mount]");
    if (dynamicArticle) {
      new MutationObserver(() => watch(dynamicArticle, "h2", true)).observe(dynamicArticle, {childList: true, subtree: true});
    }
  }
  const footer = document.querySelector(".site-footer");
  if (footer) chapters.observe(footer);
}

if (document.readyState === "loading") addEventListener("DOMContentLoaded", init, {once: true});
else init();
