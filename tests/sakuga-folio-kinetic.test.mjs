import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const componentUrl = new URL("../assets/js/sakuga-folio-kinetic.js", import.meta.url);
const coreUrl = new URL("file:///C:/Users/uzuma/.agents/skills/sakuga-vfx/core.js");
const indexUrl = new URL("../index.html", import.meta.url);

test("self-contained plain-script Sakuga component preserves native state", () => {
  assert.ok(fs.existsSync(componentUrl), "Sakuga component must exist");
  const component = fs.readFileSync(componentUrl, "utf8");
  const html = fs.readFileSync(indexUrl, "utf8");
  assert.match(html, /<script src="assets\/js\/sakuga-folio-kinetic\.js" defer><\/script>/);
  assert.doesNotMatch(html, /<script[^>]*type="module"[^>]*sakuga-folio-kinetic/);
  assert.match(component, /id="styleTgl"|getElementById\("styleTgl"\)/);
  assert.doesNotMatch(component, /customElements\.define\(["']sakuga|fx\.define|preventDefault|setAttribute\("data-style"|setAttribute\("data-theme"|localStorage|setItem|setTimeout\s*\(|persist\s*\(/);
  assert.doesNotMatch(component, /new\s+Audio|AudioContext|webkitAudioContext|\.play\(/);
  assert.match(component, /sakuga:done/);
  assert.match(component, /prefers-reduced-motion/);
  assert.match(component, /AbortController/);
  assert.match(component, /pagehide/);
});

test("Sakuga core is embedded and exposes the shared effects API", () => {
  const component = fs.readFileSync(componentUrl, "utf8");
  const core = fs.readFileSync(coreUrl, "utf8");
  const startMarker = "// >>> sakuga core";
  const endMarker = "// <<< sakuga core";
  const start = component.indexOf(startMarker);
  const end = component.indexOf(endMarker);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  assert.ok(end > start);
  assert.match(component, /class\s+Spring/);
  assert.match(component, /function\s+(burst|puff|slash|sfx|lines|ticks|kira)/);
  assert.match(core, /const\s+api\s*=\s*window\.SakugaFX/);
});

test("Sakuga failure cannot block native state", () => {
  const component = fs.readFileSync(componentUrl, "utf8");
  assert.match(component, /try\s*\{/);
  assert.match(component, /catch\s*\(/);
  assert.match(component, /if\s*\(!window\.SakugaFX\)\s*return/);
  assert.doesNotMatch(component, /stopPropagation|stopImmediatePropagation/);
});
