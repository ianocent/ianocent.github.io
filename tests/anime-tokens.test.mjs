import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const css = fs.readFileSync(new URL("../assets/css/styles.css", import.meta.url), "utf8");
const marker = "/* ANIME-SCOPED-BEGIN */";

function animeBlock() {
  const index = css.indexOf(marker);
  assert.notEqual(index, -1, "scoped Anime block must exist");
  const block = css.slice(index);
  const layoutMarker = "/* ANIME-LAYOUT-BEGIN */";
  return block.split(layoutMarker)[0];
}

function animeVariables() {
  const block = animeBlock().replace(/\/\*[\s\S]*?\*\//g, "");
  const values = {};
  for (const match of block.matchAll(/(--anime-[\w-]+)\s*:\s*([^;}]+)/g)) values[match[1]] = match[2].trim();
  return values;
}

function channels(hex) {
  const normalized = hex.trim().replace(/^#/, "");
  assert.match(normalized, /^[0-9a-fA-F]{6}$/);
  return [0, 2, 4].map((offset) => Number.parseInt(normalized.slice(offset, offset + 2), 16));
}

function luminance(hex) {
  return channels(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }).reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

function contrast(foreground, background) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function themeValues(theme) {
  const block = animeBlock();
  const section = block.match(new RegExp(`\\[data-style="anime"\\]\\[data-theme="${theme}"\\]\\s*\\{([\\s\\S]*?)\\}`))?.[1] || "";
  const values = animeVariables();
  for (const match of section.matchAll(/(--anime-[\w-]+)\s*:\s*([^;}]+)/g)) values[match[1]] = match[2].trim();
  return values;
}

test("every added Anime selector is scoped", () => {
  const block = animeBlock().replace(/\/\*[\s\S]*?\*\//g, "");
  const selectors = [...block.matchAll(/(?:^|})\s*([^{}@]+)\{/g)]
    .flatMap((match) => match[1].split(","))
    .map((selector) => selector.trim())
    .filter(Boolean);
  assert.ok(selectors.length > 0);
  for (const selector of selectors) assert.ok(selector.startsWith('[data-style="anime"]'), `unscoped selector: ${selector}`);
  assert.doesNotMatch(block, /(?:^|})\s*(?::root|body|html|\.slide|#page-scroll|#page-clip)\b/);
  assert.doesNotMatch(block, /@keyframes|animation\s*:|@keyframes|filter\s*:\s*blur|background-image\s*:\s*[^;]*gradient/i);
});

test("Anime dark + light palettes and Sakuga mapping exist", () => {
  const block = animeBlock();
  for (const token of ["--anime-ink", "--anime-paper", "--anime-panel", "--anime-accent", "--anime-shadow", "--anime-muted", "--anime-line"]) {
    assert.ok(token in animeVariables(), `${token} missing`);
  }
  for (const token of ["--sk-card", "--sk-ink", "--sk-dim", "--sk-soft", "--sk-pri", "--sk-pri-ink", "--sk-acc", "--sk-track", "--sk-r", "--sk-bw", "--sk-sh", "--sk-btn-sh", "--sk-btn-line", "--sk-alt-sh", "--sk-alt-line", "--sk-tick", "--sk-fill", "--sk-on-pri"]) {
    assert.ok(block.includes(`${token}:`), `${token} missing`);
  }
  assert.match(block, /\[data-style="anime"\]\[data-theme="dark"\]/);
  assert.match(block, /\[data-style="anime"\]\[data-theme="light"\]/);
  assert.match(block, /focus-visible/);
  assert.doesNotMatch(block, /opacity\s*:/);
});

test("actual CSS contrast meets text and non-text thresholds", () => {
  for (const theme of ["dark", "light"]) {
    const values = themeValues(theme);
    const ink = values["--anime-ink"];
    const paper = values["--anime-paper"];
    const panel = values["--anime-panel"];
    const accent = values["--anime-accent"];
    const muted = values["--anime-muted"];
    const line = values["--anime-line"];
    assert.ok(contrast(ink, paper) >= 4.5, `${theme} ink/paper ${contrast(ink, paper)}`);
    assert.ok(contrast(ink, panel) >= 4.5, `${theme} ink/panel ${contrast(ink, panel)}`);
    assert.ok(contrast(muted, paper) >= 4.5, `${theme} muted/paper ${contrast(muted, paper)}`);
    assert.ok(contrast(muted, panel) >= 4.5, `${theme} muted/panel ${contrast(muted, panel)}`);
    assert.ok(contrast(accent, paper) >= 4.5, `${theme} accent/paper ${contrast(accent, paper)}`);
    assert.ok(contrast(accent, panel) >= 4.5, `${theme} accent/panel ${contrast(accent, panel)}`);
    assert.ok(contrast(line, paper) >= 3, `${theme} line/paper ${contrast(line, paper)}`);
    assert.ok(contrast(line, panel) >= 3, `${theme} line/panel ${contrast(line, panel)}`);
  }
});
