#!/usr/bin/env node
/**
 * Design token compiler. Zero dependencies.
 *
 *   node scripts/build-tokens.mjs           write assets/css/tokens.css
 *   node scripts/build-tokens.mjs --check   exit 1 if tokens.css is stale (CI runs this)
 *   node scripts/build-tokens.mjs --watch   rebuild whenever tokens/tokens.json changes
 *
 * Input: tokens/tokens.json
 *   { "groups": [ { "id", "title", "tokens": { "<name>": { "value", "type", "description"? } } } ],
 *     "media":  [ { "id", "query", "tokens": { "<name>": { "value" } } } ] }
 *
 * A "{name}" inside a value is a reference and compiles to var(--name). It works inside larger
 * values, for example "rgba({c-ink-900-rgb}, 0.9)". The build fails on duplicate names, unknown
 * references, self references and reference cycles, and on media overrides of unknown tokens.
 */
import { readFileSync, writeFileSync, watch } from "node:fs";
import { dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = resolve(root, "tokens/tokens.json");
const OUT = resolve(root, "assets/css/tokens.css");
const HEADER = "/* GENERATED from tokens/tokens.json - do not edit */";
const REF = /\{([a-z0-9-]+)\}/g;
const NAME = /^[a-z][a-z0-9-]*$/;

function compile(source) {
  const errors = [];
  const tokens = new Map(); // name -> { value, group }
  const groups = Array.isArray(source.groups) ? source.groups : [];
  const media = Array.isArray(source.media) ? source.media : [];
  if (!groups.length) errors.push('tokens.json needs a non-empty "groups" array');

  for (const g of groups) {
    if (!g.id || !g.title) errors.push(`a group is missing its "id" or "title"`);
    for (const [name, t] of Object.entries(g.tokens ?? {})) {
      if (!NAME.test(name)) errors.push(`${name}: names are lowercase kebab-case`);
      if (tokens.has(name)) errors.push(`${name} is defined in both "${tokens.get(name).group}" and "${g.id}"`);
      if (typeof t?.value !== "string" || t.value === "") errors.push(`${name}: "value" must be a non-empty string`);
      if (typeof t?.type !== "string") errors.push(`${name}: "type" is required`);
      tokens.set(name, { value: String(t?.value ?? ""), group: g.id });
    }
  }

  const refsOf = (value) => [...value.matchAll(REF)].map((m) => m[1]);
  const checkRefs = (name, value) => {
    for (const r of refsOf(value)) {
      if (r === name) errors.push(`${name} refers to itself`);
      else if (!tokens.has(r)) errors.push(`${name} refers to {${r}}, which doesn't exist`);
    }
  };
  for (const [name, t] of tokens) checkRefs(name, t.value);

  // Cycles: depth-first walk over references
  const state = new Map(); // name -> "visiting" | "done"
  const visit = (name, path) => {
    if (state.get(name) === "done" || !tokens.has(name)) return;
    if (state.get(name) === "visiting") { errors.push(`reference cycle: ${[...path, name].join(" -> ")}`); return; }
    state.set(name, "visiting");
    for (const r of refsOf(tokens.get(name).value)) if (r !== name) visit(r, [...path, name]);
    state.set(name, "done");
  };
  for (const name of tokens.keys()) visit(name, []);

  for (const m of media) {
    if (!m.id || !m.query) errors.push(`a media block is missing its "id" or "query"`);
    for (const [name, t] of Object.entries(m.tokens ?? {})) {
      if (!tokens.has(name)) errors.push(`media "${m.id}" overrides ${name}, which doesn't exist`);
      if (typeof t?.value !== "string" || t.value === "") errors.push(`media "${m.id}" ${name}: "value" must be a non-empty string`);
      else checkRefs(name, t.value);
    }
  }

  if (errors.length) return { errors };

  const css = (value) => value.replace(REF, (_, r) => `var(--${r})`);
  const comment = (text) => (text ? ` /* ${String(text).replace(/\*\//g, "")} */` : "");
  let out = `${HEADER}\n\n:root {\n`;
  groups.forEach((g, i) => {
    out += `${i ? "\n" : ""}  /* ${g.title} */\n`;
    for (const [name, t] of Object.entries(g.tokens)) out += `  --${name}: ${css(t.value)};${comment(t.description)}\n`;
  });
  out += "}\n";
  for (const m of media) {
    out += `\n/* ${m.id} */\n@media ${m.query} {\n  :root {\n`;
    for (const [name, t] of Object.entries(m.tokens ?? {})) out += `    --${name}: ${css(t.value)};\n`;
    out += "  }\n}\n";
  }
  return { css: out, count: tokens.size };
}

function run(mode) {
  let source;
  try { source = JSON.parse(readFileSync(SRC, "utf8")); }
  catch (e) { console.error(`Can't read ${relative(root, SRC)}: ${e.message}`); return false; }
  const { css, count, errors } = compile(source);
  if (errors) { console.error("Token errors:\n  " + errors.join("\n  ")); return false; }
  const rel = relative(root, OUT);
  if (mode === "--check") {
    let current = null;
    try { current = readFileSync(OUT, "utf8"); } catch { /* missing counts as stale */ }
    if (current !== css) { console.error(`${rel} is stale. Run \`npm run tokens:build\` and commit the result.`); return false; }
    process.stdout.write(`${rel} is up to date (${count} tokens).\n`);
    return true;
  }
  writeFileSync(OUT, css);
  process.stdout.write(`Built ${count} tokens -> ${rel}\n`);
  return true;
}

const mode = process.argv[2];
if (mode && !["--check", "--watch"].includes(mode)) { console.error(`Unknown option ${mode}. Use --check or --watch.`); process.exit(2); }
const ok = run(mode);
if (mode === "--watch") {
  process.stdout.write(`Watching ${relative(root, SRC)}. Press Ctrl+C to stop.\n`);
  let timer;
  watch(SRC, () => { clearTimeout(timer); timer = setTimeout(() => run(), 100); });
} else if (!ok) {
  process.exit(1);
}
