import {BUILDING_HIT_BOUNDS, drawBuilding, drawBuildingGround} from "./voxel-terrain-buildings-20261129.js?v=smooth1";

const destinations = [
  [".landmark-sign", ".landmark-destination", "route", ".landmark-board"],
  [".gh-prism-panel", ".gh-sign-link", "route", ".gh-prism-shot"],
  [".gh-project", null, "work"],
  [".gh-band .gh-section-lead", ".gh-sign-link", "archive"],
  [".gh-index > a", null, "services"],
  [".gh-worlds", ".gh-sign-link", "play"],
  [".official-showcase-card, .server-grid > .server-card", "h3 a", "community"],
  [".gh-lab .gh-section-lead", ".gh-sign-link", "lab"],
  [".gh-next", ".gh-sign-link", "contact"],
  [".cs-list > a.cs", null, "archive"],
  [".holos > a.holo, .mods > a.mod, .grid > a.card", null, "work"],
  [".gpl-contents > a, .gp-rail > a", null, "services"],
  [".ld-server .ld-join", "a[href]", "community"],
  [".contact-band, .final", ".button[href], .btn[href], a[href]", "contact"],
];

function identity(value) {
  let hash = 0;
  for (const char of value) hash = (Math.imul(hash, 31) + char.codePointAt(0)) | 0;
  return hash >>> 0;
}

function buildingKind(kind, item, link) {
  if (kind !== "route") return kind;
  const destination = link.href.toLowerCase();
  if (destination.includes("lanternmarch")) return "play";
  if (/odyssey|signal-lost|nadir/.test(destination)) return "lab";
  if (/commonground|studio-beta/.test(destination)) return "services";
  if (/cretaceous|survivors|riftbound/.test(destination)) return "community";
  return item.closest('[data-route="games"]') ? "play" : "work";
}

function drawTrails(ctx, buildings, offset) {
  const rows = [];
  for (const building of buildings) {
    let row = rows.find(([first]) => Math.abs(first.top - building.top) < 12);
    if (!row) rows.push(row = []);
    row.push(building);
  }
  ctx.save();
  for (const row of rows) {
    row.sort((a, b) => a.x - b.x);
    for (let i = 1; i < row.length; i++) {
      const left = row[i - 1];
      const right = row[i];
      const distance = right.x - left.x;
      if (distance < 60) continue;
      for (let x = left.x + 85 * left.scale; x < right.x - 85 * right.scale; x += 8) {
        const fraction = (x - left.x) / distance;
        const world = offset + x;
        const center = left.y + fraction * (right.y - left.y);
        const y = Math.round((center + 24 + Math.sin(world / 58) * 11) / 4) * 4;
        const depth = 23 + Math.round(Math.sin(world / 33) * 6);
        ctx.fillStyle = "#77948780";
        ctx.fillRect(Math.round(x), y - 6, 8, depth + 8);
        ctx.fillStyle = "#b6c4a9c4";
        ctx.fillRect(Math.round(x), y, 8, 5);
        ctx.fillStyle = "#45665b9c";
        ctx.fillRect(Math.round(x) + 2, y + 10, 4, 2);
        ctx.fillStyle = "#61837556";
        ctx.fillRect(Math.round(x), y + depth + 2, 8, 5);
      }
    }
  }
  ctx.restore();
}

function makeDestination(root, item, selector, kind, interior) {
  const link = item.matches("a[href]") ? item : selector && item.querySelector(selector);
  if (!link || !/^https?:$/.test(link.protocol) || link.getAttribute("href").startsWith("#")) return null;
  const slot = document.createElement("span");
  slot.className = "world-building-site";
  slot.setAttribute("aria-hidden", "true");
  const host = interior ? item.querySelector(interior) : item;
  if (!host) return null;
  if (item.matches(".gh-worlds")) host.insertBefore(slot, item.querySelector(".gh-world-links"));
  else host.prepend(slot);

  const hit = document.createElement("a");
  hit.className = "world-building-hit";
  hit.tabIndex = -1;
  hit.hidden = true;
  for (const name of ["href", "target", "rel", "download", "referrerpolicy"]) {
    if (link.hasAttribute(name)) hit.setAttribute(name, link.getAttribute(name));
  }
  hit.title = link.getAttribute("aria-label") || item.querySelector("h2, h3, strong")?.textContent.trim() || link.textContent.trim();
  root.append(hit);
  const name = buildingKind(kind, item, link);
  item.dataset.worldBuilding = name;
  return {slot, link, hit, kind: name, seed: identity(link.href), feature: item.matches(".landmark-sign--feature, .gh-worlds, .gh-prism-panel")};
}

export function mountBuildingSites(canvas, progressAt, invalidate) {
  const main = document.querySelector("main");
  if (!main) return null;
  const navigation = main.querySelector(".journey-tools");
  const overlay = document.createElement("div");
  overlay.className = "world-building-hits";
  overlay.setAttribute("aria-hidden", "true");
  const sites = destinations.flatMap(([query, selector, kind, interior]) =>
    Array.from(main.querySelectorAll(query), item => makeDestination(overlay, item, selector, kind, interior)).filter(Boolean));
  if (!sites.length) return null;
  document.body.append(overlay);
  let layout;
  for (const event of ["pointerover", "pointerout"]) overlay.addEventListener(event, invalidate);
  overlay.addEventListener("mousedown", event => { if (event.button === 0) event.preventDefault(); });
  for (const event of ["focusin", "focusout"]) main.addEventListener(event, invalidate);
  function refreshLayout() {
    layout = undefined;
    invalidate();
  }
  new MutationObserver(refreshLayout).observe(main, {subtree: true, attributes: true, attributeFilter: ["hidden"]});
  if ("ResizeObserver" in window) {
    const sizes = new ResizeObserver(refreshLayout);
    sizes.observe(main);
    if (navigation) sizes.observe(navigation);
    for (const {slot} of sites) sizes.observe(slot);
  }
  document.fonts?.ready.then(refreshLayout);

  function measure({stride, view, width, height, speed, relief, scroll}) {
    const viewport = canvas.getBoundingClientRect();
    const projection = viewport.width / width;
    if (!projection) return null;
    const nav = navigation?.getBoundingClientRect();
    const navStart = nav ? navigation.previousElementSibling.getBoundingClientRect().bottom + scroll : Infinity;
    const navEnd = nav ? navigation.parentElement.getBoundingClientRect().bottom + scroll : 0;
    const plots = [];
    for (const site of sites) {
      const rect = site.slot.getBoundingClientRect();
      if (!rect.width || !rect.height) continue;
      const bounds = BUILDING_HIT_BOUNDS[site.kind];
      const ratio = Number.parseFloat(getComputedStyle(site.slot).getPropertyValue("--world-building-fill"));
      const size = Math.min(rect.width * (ratio || .83) / bounds.width, rect.height * .98 / bounds.height);
      const midpoint = (rect.left + rect.right) / 2;
      const top = rect.top + scroll;
      const centerScroll = Math.max(0, top + rect.height / 2 - viewport.height * .51);
      const reference = progressAt(centerScroll) * stride;
      const worldX = (midpoint - viewport.left) / projection + view + reference * speed;
      const corridor = Math.min(site.feature ? 76 : 46, rect.width * .065);
      const grounded = relief(worldX);
      const grade = Math.max(-10, Math.min(10, (grounded - height * .745) * projection * .17));
      const foot = top + (rect.height - bounds.height * size) / 2 - bounds.y * size + grade;
      plots.push({site, top, bottom: top + rect.height, foot, size, midpoint, reference, corridor, bounds});
    }
    for (const {site, foot, size, midpoint, bounds} of plots) {
      site.hit.style.left = `${midpoint + bounds.x * size}px`;
      site.hit.style.top = `${foot + bounds.y * size}px`;
      site.hit.style.width = `${bounds.width * size}px`;
      site.hit.style.height = `${bounds.height * size}px`;
    }
    return {projection, viewport, navStart, navHeight: nav?.height ?? 0, navEnd, plots};
  }

  function project({camera, stride, view, width, height, speed, relief, moving, scroll}) {
    const mode = moving ? "moving" : "static";
    if (document.body.dataset.worldBuildings !== mode) {
      document.body.dataset.worldBuildings = mode;
      layout = undefined;
    }
    layout ??= measure({stride, view, width, height, speed, relief, scroll});
    if (!layout) return [];
    const {projection, viewport, navStart, navHeight, navEnd, plots} = layout;
    const covered = scroll >= navStart ? Math.min(navHeight, navEnd - scroll) : 0;
    const visible = [];
    const displayed = new Set();
    for (const {site, top, bottom, foot, size, midpoint, reference, corridor, bounds} of plots) {
      if (top - scroll > viewport.bottom || bottom + 105 * size - scroll < viewport.top) continue;
      const cameraShift = moving ? corridor * Math.tanh((reference - camera) * speed * projection / corridor) : 0;
      const x = (midpoint + cameraShift - viewport.left) / projection;
      const y = (foot - scroll - viewport.top) / projection;
      const hitTop = foot + bounds.y * size - scroll;
      const hitBottom = hitTop + bounds.height * size;
      if (hitBottom > Math.max(viewport.top, covered) && hitTop < viewport.bottom) {
        const {hit} = site;
        const shift = `translateX(${cameraShift.toFixed(2)}px)`;
        const clip = covered > 0 && covered > hitTop ? `inset(${(covered - hitTop).toFixed(2)}px 0 0)` : "";
        if (hit.style.transform !== shift) hit.style.transform = shift;
        if (hit.style.clipPath !== clip) hit.style.clipPath = clip;
        if (hit.hidden) hit.hidden = false;
        displayed.add(site);
      }
      const active = site.hit.matches(":hover") || site.link.matches(":focus-visible, :hover");
      visible.push({x, y, top, scale: size / projection, active, kind: site.kind, seed: site.seed});
    }
    for (const site of sites) if (!site.hit.hidden && !displayed.has(site)) site.hit.hidden = true;
    return visible;
  }

  function paintGround(ctx, buildings, offset) {
    drawTrails(ctx, buildings, offset);
    for (const building of buildings) drawBuildingGround(ctx, building);
  }

  function paintBuildings(ctx, buildings, time) {
    for (const building of buildings) drawBuilding(ctx, building, time);
  }

  return {project, paintGround, paintBuildings, refreshLayout};
}
