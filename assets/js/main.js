/* main.js
   Boot: runs the simulation every second and detects whether Claude is available. */

// Entry point for the prototype. Imports run in dependency order: data first, then the UI that reads it.
import { $, fmtTime } from "./lib.js";
import { tick } from "./simulation.js";
import { ui } from "./ui.js";
import { copilot, setDemoMode } from "./copilot.js";
import { scene } from "./scene.js";
import { overview } from "./overview.js";
import "./layout.js";

/* ═════════════════════════════════════════════════════════════════════════
   9. BOOT
   ═════════════════════════════════════════════════════════════════════════ */
function everySecond() {
  tick(1);
  scene.updateSensors();
  ui.renderSite();
  ui.renderLines();
  $("clock").textContent = fmtTime(Date.now(), true);
  overview.renderLive();
}
overview.render();
everySecond();
setInterval(everySecond, 1000);

(async () => {
  let sample = null;
  try { sample = window.claude?.use ? await window.claude.use("sample") : null; } catch { sample = null; }
  let tools = false;
  if (sample) { try { tools = !!(await sample.limits())?.tools; } catch { tools = false; } }
  if (sample && tools) {
    copilot.sample = sample; copilot.live = true;
    $("mode").dataset.mode = "live"; $("mode").textContent = "Live: Claude";
  } else setDemoMode();
})();
