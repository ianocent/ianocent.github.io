import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const main = fs.readFileSync(new URL("../assets/js/main.js", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../assets/css/styles.css", import.meta.url), "utf8");

function kineticCss() {
  const marker = "/* ANIME-KINETIC-BEGIN */";
  const index = css.indexOf(marker);
  assert.notEqual(index, -1, "Anime kinetic block must exist");
  return css.slice(index);
}

test("native scroll-linked kinetic reveal is Anime-only and final readable", () => {
  assert.match(main, /function\s+isAnime\(/);
  assert.match(main, /function\s+applyKinetic\(/);
  assert.match(main, /dataset\.kinetic|setAttribute\("data-kinetic"/);
  assert.match(main, /--kinetic-y/);
  assert.match(main, /document\.documentElement\.getAttribute\("data-style"\)\s*===\s*"anime"/);
  assert.match(main, /scrollScheduled/);
  assert.match(main, /if\s*\(scrollScheduled\)\s*return/);
  assert.match(main, /applyKinetic\(\)/);
  assert.doesNotMatch(main, /requestAnimationFrame\(applyKinetic\)/);
  const block = kineticCss();
  assert.ok(block.includes('[data-style="anime"]'));
  assert.match(block, /var\(--kinetic-y,\s*0(?:px)?\)/);
  assert.doesNotMatch(block, /opacity|display:\s*none|visibility\s*:\s*hidden/);
  assert.doesNotMatch(block, /scroll-behavior|scroll-snap|overflow\s*:|preventDefault/);
});

test("reduced motion renders final state and disables added kinetic movement", () => {
  assert.match(main, /prefers-reduced-motion:\s*reduce/);
  assert.match(main, /reducedMotion\(\)\.matches/);
  assert.match(main, /function\s+resetKinetic\(/);
  assert.match(main, /removeProperty\("--kinetic-y"\)|removeProperty\('--kinetic-y'\)/);
  const block = kineticCss();
  assert.match(block, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(block, /transform:\s*none\s*!important/);
  assert.match(block, /transition-duration:\s*0(?:s)?\s*!important/);
  assert.doesNotMatch(block, /@keyframes|animation\s*:|animation-name\s*:\s*(?!none)/);
});

test("Anime disables classic idle drift-wall and magnetic motion", () => {
  assert.match(main, /if\s*\(isAnime\(\)\)\s*return/);
  assert.match(main, /cancelAnimationFrame\(rafId\)/);
  assert.match(main, /if\s*\(isAnime\(\)\)\s*return/);
  assert.match(main, /if\s*\(!isAnime\(\)\s*&&\s*isMobileLayout\(\)\)/);
});
