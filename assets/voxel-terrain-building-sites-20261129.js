import {BUILDING_HIT_BOUNDS, drawBuilding, drawBuildingGround} from "./voxel-terrain-buildings-20261129.js";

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
  for (const event of ["pointerover", "pointerout"]) overlay.addEventListener(event, invalidate);
  overlay.addEventListener("mousedown", event => { if (event.button === 0) event.preventDefault(); });
  for (const event of ["focusin", "focusout"]) main.addEventListener(event, invalidate);
  new MutationObserver(invalidate).observe(main, {subtree: true, attributes: true, attributeFilter: ["hidden"]});

  function project({camera, stride, view, width, height, speed, relief, moving}) {
    const mode = moving ? "moving" : "static";
    if (document.body.dataset.worldBuildings !== mode) document.body.dataset.worldBuildings = mode;
    const viewport = canvas.getBoundingClientRect();
    const nav = navigation?.getBoundingClientRect();
    const covered = nav && nav.top <= viewport.top + 1 && nav.bottom > viewport.top ? nav.bottom : 0;
    const projection = viewport.width / width;
    if (projection <= 0) return [];
    const scroll = scrollY;
    const visible = [];
    for (const site of sites) {
      const rect = site.slot.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1 || rect.top > viewport.bottom) continue;
      const bounds = BUILDING_HIT_BOUNDS[site.kind];
      const size = Math.min(rect.width * .83 / bounds.width, rect.height * .98 / bounds.height);
      if (rect.bottom + 105 * size < viewport.top) continue;
      const midpoint = (rect.left + rect.right) / 2;
      const centerScroll = Math.max(0, scroll + (rect.top + rect.bottom) / 2 - viewport.height * .51);
      const reference = progressAt(centerScroll) * stride;
      const worldX = (midpoint - viewport.left) / projection + view + reference * speed;
      const corridor = Math.min(site.feature ? 76 : 46, rect.width * .065);
      const cameraShift = moving ? corridor * Math.tanh((reference - camera) * speed * projection / corridor) : 0;
      const center = midpoint + cameraShift;
      const grounded = relief(worldX);
      const grade = Math.max(-10, Math.min(10, (grounded - height * .745) * projection * .17));
      const foot = rect.top + (rect.height - bounds.height * size) / 2 - bounds.y * size + grade;
      const x = (center - viewport.left) / projection;
      const y = (foot - viewport.top) / projection;
      const active = site.hit.matches(":hover") || site.link.matches(":focus-visible, :hover");
      visible.push({site, x, y, top: rect.top, scale: size / projection, active, kind: site.kind, seed: site.seed, hit: {
        left: center + bounds.x * size,
        top: foot + bounds.y * size,
        width: bounds.width * size,
        height: bounds.height * size,
      }});
    }
    const inView = visible.filter(({hit}) => hit.top + hit.height > viewport.top);
    const displayed = new Set(inView.map(({site}) => site));
    overlay.style.clipPath = covered ? `inset(${covered}px 0 0)` : "";
    for (const site of sites) if (!displayed.has(site)) site.hit.hidden = true;
    for (const {site, hit} of inView) {
      site.hit.style.transform = `translate(${hit.left.toFixed(2)}px, ${hit.top.toFixed(2)}px)`;
      site.hit.style.width = `${hit.width.toFixed(2)}px`;
      site.hit.style.height = `${hit.height.toFixed(2)}px`;
      site.hit.hidden = false;
    }
    return visible;
  }

  function paint(ctx, buildings, time, offset) {
    drawTrails(ctx, buildings, offset);
    for (const building of buildings) drawBuildingGround(ctx, building);
    for (const building of buildings) drawBuilding(ctx, building, time);
  }

  return {project, paint};
}
