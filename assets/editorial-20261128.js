/* Editorial motion uses the page's own images, headings, data, and links. */
const routes = {
  "work": ["Project portfolio opens in a left-to-right image sequence", "picture", ".project-picture img", 1, 710],
  "services": ["Service examples reveal vertically as each section enters", "picture", ".ed-project-figure img", 2, 670],
  "about": ["Studio story lifts into place beside its project photograph", "rise", ".studio-story p, .ed-studio-figure", 1, 530],
  "games": ["Arcade images open upward in play order", "picture", ".arcade-card .arcade-art", 3, 600],
  "contact": ["Contact heading and inquiry panel move together", "track", "h1, .contact-layout", 0, 510],
  "business-launch": ["Package and quote sections enter from opposite directions", "rise", ".launch-package, .quote-note", 3, 660],
  "case-studies": ["Case files enter as an alternating editorial index", "track", ".cs-list .cs", 2, 490],
  "case-studies/client-radar": ["Research milestones receive a tracking highlight", "ink", ".cs-article h2", 0, 470],
  "case-studies/community-game-servers": ["Hosting milestones settle one at a time", "rise", ".cs-article h2", 0, 540],
  "case-studies/custom-prints": ["Fabrication milestones descend in reading order", "rise", ".cs-article h2", 2, 570],
  "case-studies/demo-pipeline": ["Release milestones slide forward", "track", ".cs-article h2", 0, 530],
  "case-studies/discord-assistant": ["Conversation headings alternate across milestones", "track", ".cs-article h2", 2, 440],
  "case-studies/equestrian-events": ["Event milestones mark the course in sequence", "ink", ".cs-article h2", 1, 480],
  "case-studies/launch-os": ["Launch milestones lift through the article", "rise", ".cs-article h2", 1, 630],
  "case-studies/mission-control": ["Control-room milestones align in place", "track", ".cs-article h2", 1, 500],
  "case-studies/network-edge": ["Network milestones highlight from the right edge", "ink", ".cs-article h2", 2, 560],
  "case-studies/self-hosted-ai": ["Compute milestones descend before the next section", "rise", ".cs-article h2", 3, 690],
  "case-studies/studio-site": ["Design milestones slide together across the article", "track", ".cs-article h2", 3, 520],
  "case-studies/the-fleet": ["Fleet milestones highlight in alternating directions", "ink", ".cs-article h2", 3, 650],
  "case-studies/voxelburg": ["Town-building milestones rise in order", "rise", ".cs-article h2", 0, 720],
  "work/nadir": ["The dive screenshot is uncovered from the waterline", "picture", ".detail-image img", 3, 800],
  "work/fable": ["The gallery image opens across the page like a spread", "picture", ".detail-image img", 0, 740],
  "work/commonground": ["The city image is uncovered from the bottom", "picture", ".detail-image img", 2, 790],
  "work/cretaceous": ["The park image opens from the right", "picture", ".detail-image img", 1, 810],
  "servers": ["The server directory advances card by card", "track", ".server-card", 3, 620],
  "servers/paladise": ["The Paladise join card rises into view", "rise", ".server-join", 0, 620],
  "servers/embervale": ["The Embervale join card lifts with a rust edge", "ink", ".server-join", 0, 530],
  "servers/ficsit-sector-7": ["The factory join instructions slide into place", "track", ".server-join", 1, 570],
  "servers/deadfall": ["The Deadfall join card settles down into place", "rise", ".server-join", 2, 520],
  "servers/bloodmoor": ["A rust highlight passes over the Bloodmoor join title", "ink", ".server-join h2", 2, 740],
  "servers/chernarus-expeditions": ["The Chernarus title and join steps alternate", "track", "h1, .server-join", 2, 650],
  "servers/valheim": ["Valheim's title and join steps lift in sequence", "rise", "h1, .server-join", 1, 580],
  "servers/windrose": ["Windrose's address line settles from the left", "track", ".server-address", 0, 670],
  "palworld-server": ["The Paladise info and live panels settle from opposing directions", "rise", ".server-live-panel, #pal-live .card", 3, 590],
  "ai-tools": ["The tool directory comes into focus in reading order", "ink", "main .card h2", 1, 490],
  "3d-prints": ["Print options settle into a precise grid", "track", "main .mod, main .card", 1, 645],
  "announcements": ["The announcements masthead descends onto its index", "rise", "h1, .sec-head", 2, 570],
  "applications": ["The application heading leads into its form", "track", "h1, main form", 0, 560],
  "community": ["Community entries highlight like a directory", "ink", "h1, main .card h3, main .mod h3", 3, 515],
  "costs": ["Ledger and cost headings highlight in sequence", "ink", "h1, main table th", 1, 385],
  "getting-started": ["Getting-started steps lift in reading order", "rise", "h1, main .step", 1, 500],
  "ip": ["Rights and licensing headings carry a quiet imprint", "ink", "h1, main h2", 0, 410],
  "partners": ["Partner blocks align from opposite sides", "track", "h1, main .mod, main .card", 2, 615],
  "portfolio": ["Portfolio headings settle above the live catalog", "rise", "h1, [data-portfolio-grid]", 0, 670],
  "privacy": ["Privacy headings receive a short reading highlight", "ink", "h1, main h2", 2, 460],
  "rules": ["Rules headings enter sequentially from the left", "track", "h1, main h2", 1, 435],
  "showcase": ["Showcase entries present in a two-direction sequence", "rise", "h1, main .mod, main .card", 3, 760],
  "status": ["Status and health headings receive a measured highlight", "ink", "h1, main .mod h3", 3, 575],
  "studio-beta": ["The invite heading and form settle as a unit", "rise", "h1, #signup form", 1, 650],
  "support": ["Support headings align before the help options", "track", "h1, main h2", 3, 565],
  "team": ["Team sections open with a descending masthead", "rise", "h1, main h2", 2, 710],
  "terms": ["Agreement headings align along the reading edge", "track", "h1, main h2", 0, 460],
  "update-pings": ["The updates heading pulses once like an editorial marker", "ink", "h1, main h2", 1, 670],
  "agency": ["Consulting headline and section headings track into place", "track", "h1, .section-head h2", 0, 575],
  "agency/case-study": ["The project heading settles into its reading frame", "rise", "[data-cs-mount] h1, [data-cs-mount] h2", 2, 625],
  "quantum-lab": ["Experiment headings are highlighted in reading order", "ink", ".ql-article h1, .ql-article h2", 0, 510],
  "quantum-lab-chsh": ["Bell test headings advance in measurement order", "track", ".ql-article h1, .ql-article h2", 2, 590],
  "quantum-lab-depth": ["Circuit depth headings and plots settle one layer at a time", "rise", ".ql-article h1, .ql-depth, .ql-article h2", 2, 710],
  "404": ["The recovery headline slides into the reading line", "track", "h1, .text-link", 1, 550]
};

const agencyVariants = {
  "support-agent": [0, 490],
  "llm-portal": [1, 515],
  "lead-intake": [3, 545],
  "ops-dashboard": [1, 580],
  "discord-automation": [2, 615],
  "kb-rag": [3, 650]
};
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const route = document.body.dataset.route;
const motion = routes[route];
const project = new URLSearchParams(location.search).get("id");
const variant = route === "agency/case-study" && Object.hasOwn(agencyVariants, project)
  ? agencyVariants[project]
  : null;

function startMotion() {
  const main = document.querySelector("main");
  if (!main || !motion) return;
  main.dataset.editorialMotion = variant ? route + "/" + project : route;
  if (!reduceMotion.matches && "IntersectionObserver" in window && Element.prototype.animate) {
    setupMotion(main, motion);
  }
}

// Wait for query-driven agency articles to render before observing their headings.
if (document.readyState === "complete") startMotion();
else addEventListener("DOMContentLoaded", startMotion, { once: true });

function setupMotion(main, [, type, selector, direction, duration]) {
  if (variant) [direction, duration] = variant;
  const nodes = [...main.querySelectorAll(selector)].slice(0, 14);
  if (!nodes.length && main.querySelector("h1")) nodes.push(main.querySelector("h1"));
  const order = new Map(nodes.map((node, index) => [node, index]));
  const active = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (reduceMotion.matches) continue;
      const index = order.get(entry.target);
      const animation = entry.target.animate(keyframes(type, direction, index), {
        duration,
        delay: Math.min(index, 3) * 45,
        easing: "cubic-bezier(.2,.7,.26,1)"
      });
      active.add(animation);
      animation.finished.then(() => active.delete(animation), () => active.delete(animation));
    }
  }, { threshold: .18 });
  nodes.forEach(node => observer.observe(node));
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) {
      active.forEach(animation => animation.cancel());
      observer.disconnect();
    }
  }, { once: true });
}

function keyframes(type, direction, index) {
  const sign = direction % 2 ? 1 : -1;
  const stride = direction > 1 && index % 2 ? -sign : sign;
  if (type === "picture") {
    const insets = ["0 5% 0 0", "0 0 0 6%", "5% 0 0 0", "0 0 6% 0"];
    return [
      { clipPath: "inset(" + insets[direction] + ")", scale: "1.025", opacity: .8 },
      { clipPath: "inset(0)", scale: "1", opacity: 1 }
    ];
  }
  if (type === "ink") {
    return [
      { color: "var(--ed-rust)", translate: stride * 4 + "px 0" },
      { color: "inherit", translate: "0 0" }
    ];
  }
  const distance = (type === "track" ? 8 : 7) * stride;
  const translate = type === "track" ? distance + "px 0" : "0 " + distance + "px";
  return [{ translate }, { translate: "0 0" }];
}
