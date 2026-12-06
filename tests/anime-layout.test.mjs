import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const css = fs.readFileSync(new URL("../assets/css/styles.css", import.meta.url), "utf8");
const tokenMarker = "/* ANIME-SCOPED-BEGIN */";
const layoutMarker = "/* ANIME-LAYOUT-BEGIN */";
const indexBefore = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");

function layoutBlock() {
  const index = css.indexOf(layoutMarker);
  assert.notEqual(index, -1, "Anime layout block must exist");
  return css.slice(index);
}

test("full Anime art direction is scoped and not palette-only", () => {
  const block = layoutBlock();
  assert.ok(css.indexOf(layoutMarker) > css.indexOf(tokenMarker));
  for (const selector of ['[data-style="anime"] #page-clip', '[data-style="anime"] #page-scroll', '[data-style="anime"] .slide', '[data-style="anime"] .wrap', '[data-style="anime"] .hero-grid', '[data-style="anime"] .nav', '[data-style="anime"] .footer', '[data-style="anime"] .sk-card', '[data-style="anime"] .w-card', '[data-style="anime"] .wf-card']) {
    assert.ok(block.includes(selector), `${selector} missing`);
  }
  assert.match(block, /halftone|background-size:\s*\d+px\s+\d+px/i);
  assert.match(block, /border:\s*[^;]*var\(--anime-ink\)/);
  assert.match(block, /box-shadow:[^;]*var\(--anime-shadow\)/);
  assert.match(block, /text-transform:\s*uppercase/);
  assert.match(block, /asymmetric|grid-template-columns:\s*minmax\(0,\s*1\.\d+fr\)/);
});

test("Anime has safe responsive single-column layout without new content", () => {
  const block = layoutBlock();
  assert.match(block, /@media\s*\(max-width:\s*768px\)/);
  assert.match(block, /grid-template-columns:\s*1fr/);
  assert.match(block, /env\(safe-area-inset-/);
  assert.match(block, /overflow-x:\s*(?:hidden|clip)/);
  assert.match(block, /max-width:\s*100%/);
  assert.match(block, /min-width:\s*0/);
  assert.doesNotMatch(block, /scroll-behavior\s*:|scroll-snap-type\s*:\s*(?:y|x|mandatory|proximity)|scroll-snap-align\s*:\s*start/);
  const withoutDisabledAnimation = block.replace(/animation-name:\s*none(?:\s*!important)?/g, "");
  assert.doesNotMatch(withoutDisabledAnimation, /animation(?:-name)?\s*:/);
  assert.doesNotMatch(block, /@keyframes/);
});

test("Anime disables inherited classic idle motion only inside scope", () => {
  const block = layoutBlock();
  assert.match(block, /\[data-style="anime"\]\s*\*[\s\S]*animation-name:\s*none/);
  assert.match(block, /\[data-style="anime"\][^{]*#bg-layer[^{]*\{/);
  assert.match(block, /\[data-style="anime"\][^{]*\.cinema-scanline[^{]*\{/);
  assert.match(block, /animation-name:\s*none\s*!important/);
  assert.equal(indexBefore.includes("data-style=\"anime\""), false);
});
