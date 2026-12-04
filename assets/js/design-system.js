/* design-system.js
   Renders the token sections of the design system page straight from tokens/tokens.json, the same file
   that builds assets/css/tokens.css, so the page can never drift from the source. Also draws live chart
   examples with lib.js and wires up the collapsible demos. */

import { $, buildChart, h } from "./lib.js";

const REF = /\{([a-z0-9-]+)\}/g;
const SUBGROUPS = {
  "color-surface": "Surfaces", "color-text": "Text", "color-border": "Borders", "color-accent": "Accent",
  "color-status": "Status", "color-chart": "Chart series", "color-emission": "Emission scale",
  "color-print": "PDF report", "color-hover": "Utility", "color-checker": "Utility",
};

/** Flatten the groups into one list. Each token keeps its raw value, its CSS form and its final value. */
function flatten(source) {
  const list = [];
  for (const g of source.groups) {
    for (const [name, t] of Object.entries(g.tokens)) list.push({ name, var: `--${name}`, group: g, ...t });
  }
  const byName = new Map(list.map((t) => [t.name, t]));
  const resolve = (value, depth = 0) => (depth > 12 ? value : value.replace(REF, (_, r) => resolve(byName.get(r)?.value ?? `{${r}}`, depth + 1)));
  for (const t of list) {
    t.resolved = resolve(t.value);
    const whole = t.value.match(/^\{([a-z0-9-]+)\}$/);
    t.alias = whole ? `--${whole[1]}` : null;
  }
  return list;
}

const shown = (t) => (t.resolved === t.value ? t.value : `${t.resolved}  (${t.value.replace(REF, "--$1")})`);
const isRgbList = (t) => /^\d+, \d+, \d+$/.test(t.resolved);

function renderColors(tokens) {
  const box = $("colorGroups");
  const sections = new Map();
  for (const t of tokens.filter((x) => x.type === "color")) {
    const key = t.group.id === "semantic" ? (SUBGROUPS[t.name.split("-").slice(0, 2).join("-")] ?? t.group.title) : t.group.title;
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key).push(t);
  }
  for (const [title, list] of sections) {
    box.append(h("h3", { class: "ds-sub" }, title),
      h("div", { class: "ds-swatches" }, list.map((t) => h("div", { class: "swatch" },
        h("div", { class: "chip" }, h("i", { style: `background: ${isRgbList(t) ? `rgb(var(${t.var}))` : `var(${t.var})`}` })),
        h("div", { class: "meta" },
          h("code", {}, t.var),
          h("span", { class: "val" }, t.resolved),
          t.alias ? h("span", { class: "alias" }, `→ ${t.alias}`) : null,
          t.description ? h("span", { class: "desc" }, t.description) : null)))));
  }
}

function renderType(tokens) {
  $("families").append(...tokens.filter((t) => t.type === "font-family").map((t) => h("div", { class: "family-card frame" },
    h("code", {}, t.var),
    h("div", { class: "specimen big", style: `font-family: var(${t.var})` }, t.name.endsWith("code") ? "co2_released_t" : "Clinker 1,459,773 t"),
    h("div", { class: "alpha", style: `font-family: var(${t.var})` }, "ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789"),
    h("p", { class: "ds-usage" }, t.description))));

  $("typeScale").tBodies[0].append(...tokens.filter((t) => t.type === "font-size").map((t) => h("tr", {},
    h("td", {}, h("code", {}, t.var)), h("td", {}, t.resolved),
    h("td", {}, h("span", { class: "specimen", style: `font-size: var(${t.var})` }, t.description ? t.description.replace(/\.$/, "") : "Released CO2 139,996 t")))));

  const rows = tokens.filter((t) => t.type === "font-weight" || t.name.startsWith("ls-"));
  $("weights").tBodies[0].append(...rows.map((t) => h("tr", {},
    h("td", {}, h("code", {}, t.var)), h("td", {}, t.resolved),
    h("td", {}, h("span", { class: "specimen", style: `${t.type === "font-weight" ? "font-weight" : "letter-spacing"}: var(${t.var}); font-size: var(--fs-xl)` }, "Line 2 back within permit limit")))));

  renderTable("lineHeights", tokens.filter((t) => t.name.startsWith("lh-")));
}

function renderTable(id, list) {
  $(id).tBodies[0].append(...list.map((t) => h("tr", {}, h("td", {}, h("code", {}, t.var)), h("td", {}, shown(t)), h("td", {}, t.description || ""))));
}

function renderSpacing(tokens) {
  $("spaceTokens").tBodies[0].append(...tokens.filter((t) => /^space-\d+$/.test(t.name)).map((t) => h("tr", {},
    h("td", {}, h("code", {}, t.var)), h("td", {}, t.resolved),
    h("td", {}, h("span", { class: "space-demo", style: `width: var(${t.var})` })))));
}

function renderAll(tokens, media) {
  $("allTokens").tBodies[0].append(...tokens.map((t) => h("tr", {},
    h("td", {}, h("code", {}, t.var)), h("td", {}, t.type), h("td", {}, shown(t)), h("td", {}, t.description || ""))));
  $("mediaTokens").tBodies[0].append(...media.flatMap((m) => Object.entries(m.tokens).map(([name, t]) => h("tr", {},
    h("td", {}, h("code", {}, `@media ${m.query}`)), h("td", {}, h("code", {}, `--${name}`)), h("td", {}, t.value)))));
}

function renderCharts() {
  const days = ["Mon 28", "Tue 29", "Wed 30", "Thu 1", "Fri 2", "Sat 3", "Sun 4", "Mon 5"];
  $("chartDemo").append(
    buildChart({ title: "Released CO2 by line, per day", kind: "bar", unit: "t", labels: days,
      series: [{ name: "Line 1", values: [2398, 2410, 2377, 2402, 2391, 2415, 2380, 1203] }, { name: "Line 2", values: [2305, 2311, 2296, 1540, 2318, 2302, 2120, 1166] }],
      reference_line: { value: 2688, label: "Daily equivalent of permit limit" } }),
    buildChart({ title: "Released intensity vs target", kind: "line", unit: "t CO2 per t clinker", labels: days,
      series: [{ name: "Line 1", values: [0.841, 0.846, 0.838, 0.842, 0.849, 0.844, 0.84, 0.843] }, { name: "Line 2", values: [0.862, 0.866, 0.859, null, 0.868, 0.861, 0.865, 0.863] }],
      reference_line: { value: 0.85, label: "Target 0.850" } }));
}

// Example figures: bar widths and markers are data, so they're set here rather than in style attributes
for (const el of document.querySelectorAll("[data-w]")) el.style.width = `${el.dataset.w}%`;
for (const el of document.querySelectorAll("[data-x]")) el.style.left = `${el.dataset.x}%`;

// Side panel examples: the toggle collapses and expands its own panel
for (const btn of document.querySelectorAll(".ds-toggle")) {
  btn.addEventListener("click", () => {
    const panel = btn.closest(".panel"), collapsed = panel.dataset.collapsed !== "true";
    panel.dataset.collapsed = String(collapsed);
    btn.setAttribute("aria-expanded", String(!collapsed));
    btn.title = btn.querySelector(".sr-only").textContent = collapsed ? "Expand panel" : "Collapse panel";
    panel.querySelector(".panel-body").inert = collapsed;
  });
}

// Overview column example: the toggle collapses and expands it, and the cards fade at the scroll edges
for (const btn of document.querySelectorAll(".ds-dash-toggle")) {
  btn.addEventListener("click", () => {
    const dash = btn.closest(".dash"), collapsed = dash.dataset.collapsed !== "true";
    dash.dataset.collapsed = String(collapsed);
    dash.querySelector(".dash-body").inert = collapsed;
    dash.querySelector(".dash-head .icon-btn").setAttribute("aria-expanded", String(!collapsed));
  });
}
for (const sc of document.querySelectorAll(".ds-dashes .dash-scroll")) {
  const fades = () => { sc.dataset.moreAbove = String(sc.scrollTop > 1); sc.dataset.moreBelow = String(sc.scrollTop < sc.scrollHeight - sc.clientHeight - 1); };
  sc.addEventListener("scroll", fades, { passive: true }); fades();
}

renderCharts();
try {
  const res = await fetch("../tokens/tokens.json", { cache: "no-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const source = await res.json();
  const tokens = flatten(source);
  const media = source.media ?? [];
  renderColors(tokens);
  renderType(tokens);
  renderTable("shapeTokens", tokens.filter((t) => t.name.startsWith("radius-") || t.name.startsWith("glow-") || ["size-border", "size-rule", "size-chamfer"].includes(t.name)));
  renderTable("elevationTokens", tokens.filter((t) => t.name.startsWith("shadow-") || t.name.startsWith("blur-") || t.name.startsWith("bp-") || t.name === "space-float" ||
    (t.name.startsWith("size-") && !["size-border", "size-rule", "size-chamfer"].includes(t.name)) || ["color-surface-float", "color-surface-card"].includes(t.name)));
  renderSpacing(tokens);
  renderTable("sceneTokens", tokens.filter((t) => (t.group.id === "scene" && t.type !== "color") || t.group.id === "motion"));
  renderAll(tokens, media);
  $("tokenStatus").textContent = `${tokens.length} tokens in ${source.groups.length} groups, read live from tokens/tokens.json.`;
} catch (e) {
  console.error(e);
  $("tokenStatus").className = "ds-note bad";
  $("tokenStatus").textContent = `Couldn't load the token list (${e.message}). If you opened this file directly, serve the folder instead: run \`npm start\` and open http://localhost:8080/design-system/. The components below still render.`;
}
