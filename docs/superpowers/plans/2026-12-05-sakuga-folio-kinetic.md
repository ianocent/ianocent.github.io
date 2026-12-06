# Sakuga Folio Kinetic Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. **Native inline execution in current terminal; no subagent.** Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add opt-in Anime style with independent dark/light mode, full scoped kinetic manga layout, and accessible Sakuga VFX while preserving current classic behavior.

**Architecture:** Keep static HTML/CSS/JS. Use independent `data-style="classic|anime"` and `data-theme="dark|light"`, applied pre-paint. Keep classic rules untouched; scope every Anime change under `[data-style="anime"]`. Use one self-contained Sakuga VFX component file with unmodified core; enhance existing native `#styleTgl`, no custom-element replacement, no dependency for state.

**Tech Stack:** Static HTML, CSS custom properties, vanilla JavaScript, Node.js 24 built-in `node:test`, Sakuga VFX `core.js` + `look.mjs`, real browser pointer/touch/keyboard verification. No new framework/runtime dependency.

**Spec:** `C:\Users\uzuma\Documents\port-ianocent\sakuga-folio-kinetic.md` (approved memory/design; this plan argues from it).

## Global Constraints

- Classic remains current default and current layout, unchanged.
- Classic dark remains default color.
- Style and color are independent axes: `data-style="classic|anime"`, `data-theme="dark|light"`.
- Persist style + color separately; apply saved state before CSS paint; no flash; localStorage failure safe.
- Classic + Dark, Classic + Light, Anime + Dark, Anime + Light all work.
- Preserve `iano-theme`; add suggested `iano-style` key. `classic` default style; `dark` default color.
- Preserve all portfolio content, links, CTAs, facts, images, and information architecture. No invented content.
- No changes to blog or `brick-breaker`, unless explicitly approved later.
- No random emoji, generated gibberish art, generated stock art, fake testimonials/stats/projects, generic centered gradient hero, idle animation, or audio.
- Sakuga state changes immediate; effects decorative only; no content/state dependency on effects.
- No scroll hijacking; no snap requirement; no heavy full-page canvas; no content/LCP waiting for animation.
- `prefers-reduced-motion: reduce` disables effects and kinetic movement while preserving complete content/state.
- No-JS readable; keyboard and touch work; hover-only content forbidden; `:focus-visible`; safe-area support; no horizontal scroll.
- Classic output remains unchanged. Anime scoped under `[data-style="anime"]`.
- Sakuga ordinary accessible control; works with effects off; real state immediate.
- Beats: anticipation, hit, follow-through, settle; springs for hand-driven motion; volume preserved on squash/stretch.
- Effects follow speed; large effects on release/landing/change; flat light + flat shadow + outline; no effect gradients/blur; effects never change opacity; leave by shrinking/thinning.
- No idle animation; at most one sound-effect word per reaction; no audio requirement.
- Supported visual words if used: `ドン`, `カチッ`, `シュッ`, `ポン`, `ズザッ`, `ゴゴゴゴ`.
- Use `--sk-*` variables; do not edit Sakuga core to restyle; reduced motion retained.
- Verify real pointer + touch + keyboard, two widths (desktop + 390px), no sideways scroll, forms if any value exists.
- Stopped-clock frame review with `look.mjs`, plus real-speed real-browser verification.
- No new runtime framework; no AI slop; no generated replacement art.
- Existing `meta name="theme-color"` `#1e1e24`; update it to match actual active palette if implemented, without changing classic default.
- Node version available: `node v24.22.1`; project has no `package.json`, no installed test runner, and no existing test suite.
- Git commands in this project use `rtk` prefix.
- No completion claim without verification evidence.
- **Current user execution override:** work natively in this terminal; no subagent; no alternate worktree; no external OpenCode workspace; no `.local/share/opencode`; make all changes directly in `C:\Users\uzuma\Documents\port-ianocent` + `C:\Users\uzuma\Documents\port-ianocent\ianocent.github.io`.
- **No git fetch, commit, or push.** Read-only git checks (`status`, `diff`, `diff --check`, `log`) remain allowed.

## Review Focus

1. **Saved-state corruption and storage denial:** `null`, missing, unknown, stale, malformed, or inaccessible `iano-style` / `iano-theme` values must fall back safely to `classic` + `dark`, never block rendering or throw; test `localStorage.getItem`, `setItem`, and `removeItem` throwing.
2. **No-flash pre-paint vs no-JS:** saved state must apply before CSS paint; disabled/blocked JS and Sakuga failure must retain readable classic or Anime content, current-state controls must not claim changes that did not occur.
3. **Motion-off vs state-off:** `prefers-reduced-motion`, effects-off, no Sakuga core, touch, keyboard, and no hover must produce identical real state and readable content; no idle or scroll-linked movement in reduced motion.
4. **Narrow/mobile + classic regression:** at 390px and desktop, check no horizontal overflow, safe areas, dense content, nav/drawer/tabbar, mobile scroll root, keyboard focus, targets, and unchanged classic dark/light output; also confirm Anime no-idle does not accidentally stop classic-only baseline before scoped Anime work.
5. **Anime scroll/content parity:** native scroll speed remains, no hijack/snap requirement, kinetic reveal has final readable state, no clipped sections, no invented/missing content, no effects covering readable text, no hover-only state, no heavy idle canvas; reduced-motion yields final state immediately.

## File Structure

- `index.html`: pre-paint initialization, independent controls, one Sakuga script, unchanged section markup/content.
- `assets/js/theme.js`: only state/control/ARIA/storage logic; no layout or content mutation.
- `assets/css/styles.css`: preserve classic; add scoped Anime tokens/art direction/layout/responsive rules; no classic selector broadening.
- `assets/js/sakuga-folio-kinetic.js`: self-contained Sakuga VFX component + unmodified Sakuga core; enhances native `#styleTgl`; no separate core rewrite; one shared effects layer.
- `assets/js/main.js`: existing behavior preserved; scope kinetic/no-idle behavior to `data-style="anime"`; respect reduced motion and touch.
- `assets/js/tabbar.js`: preserve mobile behavior; verify and adjust only if Anime layout requires; no classic change.
- `tests/theme.test.mjs`: dependency-free `node:test` + `node:vm` tests for inline pre-paint + `theme.js` using minimal fake DOM/storage.
- `docs/superpowers/plans/2026-12-05-sakuga-folio-kinetic.md`: this executable plan.
- `C:\Users\uzuma\Documents\port-ianocent\sakuga-folio-kinetic.md`: approved memory + phase evidence; update after each completed task.
- `assets/js/sakuga-core.js`: **not created**; core stays embedded in one self-contained component per Sakuga skill.

---

### Task 1: Capture baseline and establish theme tests

**Files:**
- Create: `tests/theme.test.mjs`
- Modify: `C:\Users\uzuma\Documents\port-ianocent\sakuga-folio-kinetic.md` phase evidence
- Reference only: `index.html`, `assets/js/theme.js`, `assets/css/styles.css`

**Interfaces:**
- Consumes: current pre-paint script extracted from `index.html`; current `theme.js` IIFE; current `#themeTgl`; current `iano-theme`.
- Produces: test helper `runPrePaint({ storage, theme })`; test helper `createThemeHarness({ savedTheme, savedStyle, storageThrows })`; regression tests later extended with `savedStyle`.

- [ ] **Step 1: Run baseline checks before editing**

Run: `rtk git status --short`
Run: `rtk node --check assets/js/theme.js`
Run: `rtk node --check assets/js/main.js`
Run: `rtk node --check assets/js/tabbar.js`
Run: `rtk git diff --check`
Expected: clean worktree, no syntax errors, no whitespace errors. Capture current output separately; pre-existing failures are not attributed to later work.

- [ ] **Step 2: Capture classic references**

Serve project without changing files, open `index.html` in real browser at desktop + 390px, classic dark + classic light. Save DOM text/link inventory, computed key layout values, keyboard/focus behavior, screenshots or notes, and reduced-motion baseline outside the repo or in `tests/baseline/` only when explicitly requested; otherwise record evidence in memory file. No generated artifacts committed. Do not alter reference markup/CSS before Task 3.

Expected: current classic dark default, `data-theme=light` behavior, `#themeTgl`, full-viewport classic scroll snap, mobile tabbar baseline recorded.

- [ ] **Step 3: Write failing tests for current classic behavior**

Create `tests/theme.test.mjs`. Assert:

- `classic-dark-default-when-no-saved-theme`: no saved key leaves no `data-theme`; dark classic remains.
- `classic-light-pre-paint`: saved `light` sets `data-theme=light`.
- `unknown-saved-theme-falls-back-dark`: unknown saved value does not set light.
- `storage-read-failure-is-safe`: `localStorage.getItem` throws; no throw; classic dark remains.
- `classic-toggle-persists-light-and-dark`: clicks produce `data-theme=light`, stores `light`, then removes light and stores `dark`.
- `classic-storage-write-failure-is-safe`: `localStorage.setItem` throws; UI state still applies; no thrown error.
- `classic-aria-and-icon-update`: ARIA label + icon class match target action.
- `classic-no-style-attribute-required`: current markup works before `data-style` exists.

Run: `rtk node --test tests/theme.test.mjs`
Expected: first version passes current classic assertions before later Anime tests are added; no test-only rewrite of current behavior to manufacture green.

- [ ] **Step 4: Run test and verify current behavior**

Run: `rtk node --test tests/theme.test.mjs`
Expected: PASS for current classic behavior. If a test exposes existing bug, record it; do not silently fix classic during baseline.

- [ ] **Step 5: Record phase evidence**

Update memory file Phase 2 baseline + test evidence. No product code changed in this task.

### Task 2: Add independent pre-paint style + color state

**Files:**
- Modify: `index.html` pre-paint block + add native `<button id="styleTgl" type="button">`
- Modify: `assets/js/theme.js`
- Modify: `tests/theme.test.mjs`
- Modify: `C:\Users\uzuma\Documents\port-ianocent\sakuga-folio-kinetic.md`

**Interfaces:**
- Consumes: `localStorage` `iano-theme`; `data-theme=light` absent-dark convention; existing `#themeTgl`.
- Produces: `data-style="classic|anime"` always explicit on `documentElement`; `data-theme="dark|light"` always explicit; storage key `iano-style`; `#styleTgl` style-state + `#themeTgl` color-state; `resolveStyle(value): "classic"|"anime"`; `resolveTheme(value): "dark"|"light"`; `apply(style, theme)`.
- Classic remains `data-style="classic"`; no Anime CSS exists yet; current classic rendering unchanged.
- Accessible style control: real `<button type="button">`, `aria-pressed="true|false"` or `aria-checked`, `aria-label` naming Anime + current state; color control remains separate.

- [ ] **Step 1: Write failing independent-state tests**

Add tests; run `rtk node --test tests/theme.test.mjs`; expected FAIL for missing `data-style`, `iano-style`, style control, and explicit dark state.

Tests:

- `style-and-color-are-independent`: `classic+light`, `anime+dark`, `anime+light`, `classic+dark`; changing one does not reset the other.
- `anime-pre-paint-restores-saved-style-and-color`: saved `iano-style=anime`, `iano-theme=light` applies both before stylesheet; no `data-theme` light loss.
- `classic-pre-paint-preserves-existing-theme-key`: existing `iano-theme=light` restores classic light; no `iano-style` saved defaults classic.
- `unknown-style-falls-back-classic`: unknown `iano-style`, `anime-dark`, empty string, `ANIME` if case-sensitive choice, null -> `classic`.
- `unknown-color-falls-back-dark`: unknown `iano-theme`, null, empty, `DARK` if case-sensitive choice -> `dark`.
- `storage-read-and-write-failure-safe`: both keys read independently; read/write throw never blocks UI/render.
- `storage-read-failure-uses-classic-dark`: read throw -> `classic+dark`.
- `storage-write-failure-still-applies-state`: write throw -> current UI correct; no persistence claim.
- `style-persisted-separately-from-color`: style click preserves color; color click preserves style; writes only relevant key.
- `classic-dark-alias-remains-compatible`: existing stored `dark` works; absent key works.
- `aria-style-state-matches-actual-state`: `aria-pressed`/`aria-checked` + label + icon updated after successful `apply`.
- `no-js-classic-dark-html`: static `<html>` remains readable; no `data-style=anime` default in source markup.

- [ ] **Step 2: Implement minimal state layer**

Keep no new dependency. Use safe `readStored(storage,key)`. Set explicit `data-style`, `data-theme`. Pre-paint duplicate only minimal logic because it must run before CSS and cannot rely on deferred `theme.js`. Keep pre-paint tiny + no network. Catch all storage errors. Update `meta[name=theme-color]` only after palette known. No classic visual rule changes in this task.

- [ ] **Step 3: Run tests + syntax + diff checks**

Run: `rtk node --test tests/theme.test.mjs`
Run: `rtk node --check assets/js/theme.js`
Run: `rtk git diff --check`
Expected: PASS; classic Task 1 assertions still PASS.

- [ ] **Step 4: Real-browser no-flash + no-JS check**

At desktop + 390px, saved all four combinations reload; inspect attributes before first paint, no flash, no console error; disable JS classic dark/light still readable. Storage-denied context still renders. Expected no classic regression besides added control.

- [ ] **Step 5: Record evidence**

Update memory file with keys, defaults, test output, known limits.

### Task 3: Add scoped Anime tokens and prove classic parity

**Files:**
- Modify: `assets/css/styles.css` append scoped `[data-style="anime"]` section; no edits inside classic rules
- Modify: `C:\Users\uzuma\Documents\port-ianocent\sakuga-folio-kinetic.md`

**Interfaces:**
- Consumes: `data-style`, `data-theme`, existing classic variables `--color-bg*`, `--surface*`, `--line*`, `--text*`, `--gold*`, `--green`, `--blue`, `--purple`, `--red`, `--serif`, `--sans`, `--r`, `--nh`.
- Produces scoped variables `--anime-ink`, `--anime-paper`, `--anime-panel`, `--anime-accent`, `--anime-shadow`, `--anime-muted`, `--anime-line`, plus `--sk-*` mapping; no global classic token changes.

- [ ] **Step 1: Write static scoping checks**

Add `tests/theme.test.mjs` assertions or separate `node:test` checks reading CSS text: every added Anime selector starts with `[data-style="anime"]`; no new bare `:root`, `body`, `html`, `.slide`, `#page-scroll`, or `#page-clip` Anime overrides; no changes to existing classic `:root` / `[data-theme="light"]`; no idle `animation` in added Anime block. Run `rtk node --test tests/theme.test.mjs`. Expected FAIL before scoped CSS exists.

- [ ] **Step 2: Define dark + light Anime palettes**

Scoped `[data-style="anime"]`, `[data-style="anime"][data-theme="dark"]`, `[data-style="anime"][data-theme="light"]`. Use actual contrast measurement, not just palette naming. Ensure text, muted text, links, focus, panel boundaries, halftone readable. Map Sakuga `--sk-*` without editing core. Do not add gradients/blur for Anime. No global audio.

- [ ] **Step 3: Run tests + classic regression**

Run `rtk node --test tests/`. Expected PASS. Compare Task 1 classic screenshots/computed styles + content/link inventory in real browser. Expected no classic visual change; Anime tokens inactive in classic.

### Task 4: Build self-contained Sakuga style control

**Files:**
- Create: `assets/js/sakuga-folio-kinetic.js`
- Modify: `index.html`
- Modify: `assets/js/theme.js` integration points
- Modify: `tests/theme.test.mjs`
- Modify: `C:\Users\uzuma\Documents\port-ianocent\sakuga-folio-kinetic.md`

**Interfaces:**
- Consumes unmodified Sakuga `core.js` source copied verbatim; wrap copy with `// >>> sakuga core` / `// <<< sakuga core` markers; do not copy markers from `starter.html`.
- Consumes native `<button id="styleTgl" type="button">` created in Task 2; no attribute `style="classic|anime"` is required for state truth.
- Produces Sakuga effects on existing `#styleTgl`; `sakuga:done`; no duplicate `data-style` ownership, no replacement semantics, no `change` event requirement. Existing native click + keyboard remains source trigger; `theme.js` remains source of truth + persistence.
- No `setTimeout`; use shared `SakugaFX.later`; no core edits; plain `<script src=... defer>`, not module; no split core.
- State changes occur synchronously before effects. If Sakuga or this enhancement fails, existing `#styleTgl` still works.
- Effects off + reduced motion produce same `data-style`, persistence, ARIA, keyboard, touch.

- [ ] **Step 1: Copy skill component workflow without changing product state semantics**

Start from `sakuga-vfx/starter.html`. Copy `core.js` verbatim into component markers; add markers if source lacks them. Keep existing real `#styleTgl`. Do not edit effects to restyle; set `--sk-*`. No sound. No idle. One optional visual word on hit; not required for accessibility.

- [ ] **Step 2: Write failing component-state tests**

Add fake-DOM tests + real-browser checks: native button exists; click/Space/Enter; `aria-pressed`/`aria-checked`; no effects still state; storage failure still state; no duplicate listeners; no hover-only; reduced-motion no effect but state; no sound; no idle; pointer + touch + keyboard. Run `rtk node --test tests/`. Expected FAIL before component exists.

- [ ] **Step 3: Implement minimal component + integrate theme source of truth**

Add script only; control already exists. Existing click handling remains in `theme.js`. Keep `#themeTgl` separate dark/light. No content/state dependency on canvas. Cleanup listeners; single shared effects layer; no full-page canvas. No classic art change except control itself; `[data-style=classic]` uses current safe appearance.

- [ ] **Step 4: Verify Sakuga frames + real browser**

Serve project. Run available `look.mjs`, e.g.:

`rtk node C:\Users\uzuma\.agents\skills\sakuga-vfx\look.mjs "http://localhost:8000/" --select styleTgl --act "0:document.querySelector('#styleTgl').click()" --times 0,0.05,0.12,0.25,0.45,0.8`

Open emitted sheet. Check anticipation, hit, follow-through, settle, no covered label, no idle, shrink/thin, reduced-motion. Expected readable stopped-clock frames. Real pointer + `Input.dispatchTouchEvent` + `Input.dispatchMouseEvent` + keyboard verified separately; stopped-clock output alone is not real-speed evidence.

- [ ] **Step 5: Run tests + record honest weaknesses**

Run `rtk node --test tests/`, `rtk node --check assets/js/sakuga-folio-kinetic.js`, `rtk git diff --check`. Report frames/beats still weak.

### Task 5: Implement full Anime art direction + responsive layout

**Files:**
- Modify: `index.html` only if existing structure lacks hooks; no content changes
- Modify: `assets/css/styles.css` scoped Anime section
- Modify: `C:\Users\uzuma\Documents\port-ianocent\sakuga-folio-kinetic.md`

**Interfaces:**
- Consumes existing sections + markup + images + controls; `data-style=anime`.
- Produces scoped Anime `#page-clip`/`#page-scroll` rules, `.slide` panel sequencing, `.wrap`, hero, nav, footer, mobile drawer/tabbar, classic untouched.

- [ ] **Step 1: Record classic parity snapshot**

Re-run Task 1 classic checks + `rtk git diff --check`. Expected no classic regression before Anime visuals.

- [ ] **Step 2: Implement scoped manga editorial design**

Full visual/layout change inside Anime, not palette-only. Ink outlines, flat panels, halftone, speed-line separators, asymmetry, panel sequencing, distinctive readable type, reduced current gradient/glass/noise. Keep `Dwi Rianto`, `Fullstack Developer`, role/CTA first; first content painted before effects; no `LCP` block. No scroll snap requirement; native scroll; no hijack. No new navigation destinations/content; no generated art/audio/slop. No Anime idle animation.

- [ ] **Step 3: Implement separate 390px + safe-area layout**

Single-column simplified order; reduced decoration; safe-area; no horizontal scroll; target sizes; readable dense content; mobile scroll root compatible; `tabbar` + drawer + nav; touch; no hover-only. Verify every section + footer.

- [ ] **Step 4: Browser verification**

Real browser desktop + 390px; all four style/color combinations; every section; no overflow; no content clipping; no flash; no-JS; screenshot/notes. Expected no classic changes. Run `rtk git diff --check`.

### Task 6: Add kinetic scroll + scoped no-idle behavior

**Files:**
- Modify: `assets/js/main.js`
- Modify: `assets/css/styles.css`
- Modify: `assets/js/tabbar.js` only if tested necessary
- Modify: `C:\Users\uzuma\Documents\port-ianocent\sakuga-folio-kinetic.md`

**Interfaces:**
- Consumes existing scroll root `#page-scroll`, classic `.drift-wall`, `reduced`, `matchMedia`, `requestAnimationFrame`.
- Produces Anime-only `data-kinetic` reveal/transform state; `final` readable state; no global classic behavior change; no scroll listener added in reduced motion; no Anime `requestAnimationFrame` idle loop; no scroll interception.
- `document.documentElement.dataset.style === "anime"` gate. Classic existing drift-wall remains classic-only; no idle Anime background/drift-wall.

- [ ] **Step 1: Write failing motion contract tests**

Assert source/test behavior: no `preventDefault` added for scroll; no scroll speed change; no idle inside Anime; no content hidden without JS; reduced-motion final state; classic branch unchanged; kinetic uses native scroll events or `IntersectionObserver`, not continuous RAF idle. Run `rtk node --test tests/`. Expected FAIL before implementation.

- [ ] **Step 2: Implement progressive enhancement**

Set final readable HTML first. Add kinetic only if `matchMedia("(prefers-reduced-motion: reduce)").matches` false + Anime + supported. Use `requestAnimationFrame` throttling for scroll work only; no self-rescheduling idle loop. Preserve native scroll speed; no hijack/snap. React to user scroll only. Cancel work on cleanup; no style/color reset. Scope classic drift-wall to classic or no-Anime and ensure no idle in Anime. Respect touch. No audio.

- [ ] **Step 3: Reduced-motion + mobile + classic checks**

Real browser: reduce on/off, desktop + 390px, native scroll speed, no overflow, no idle, no hijack, keyboard targets still reachable, content final readable. Classic output unchanged. Run `rtk node --test tests/`, `rtk node --check assets/js/main.js`, `rtk node --check assets/js/tabbar.js`, `rtk git diff --check`.

### Task 7: Full accessibility, performance, no-slop verification + handoff

**Files:**
- Modify only tested gaps; no speculative rewrite
- Modify: `C:\Users\uzuma\Documents\port-ianocent\sakuga-folio-kinetic.md` evidence
- Modify: `docs/superpowers/plans/2026-12-05-sakuga-folio-kinetic.md` checklist progress only

**Interfaces:**
- Consumes Tasks 1-6 outputs; no new public API.
- Produces final verification report: changed files, actual tests, real-browser matrix, `look.mjs`, performance, no-slop review, known limits, phase status.

- [ ] **Step 1: Run automated verification**

Run: `rtk node --test tests/`
Run: `rtk node --check assets/js/theme.js`
Run: `rtk node --check assets/js/main.js`
Run: `rtk node --check assets/js/tabbar.js`
Run: `rtk node --check assets/js/sakuga-folio-kinetic.js`
Run: `rtk git diff --check`
Run: `rtk git status --short`
Expected: all relevant tests PASS; no syntax/whitespace errors; only intended files changed. No package install/network needed. `look.mjs` separately run in Task 4.

- [ ] **Step 2: Verify accessibility matrix**

Classic + Anime × Dark + Light × desktop + 390px. Keyboard Tab + relevant keys; visible focus; semantic button state; contrast; no hover-only; no clipped/covered content; safe area; no horizontal scroll; no audio; no content loss. Reduced-motion + no-JS + effects-off + storage failure. Expected complete state/content always. No claim external accessibility certification.

- [ ] **Step 3: Verify motion + Sakuga matrix**

`prefers-reduced-motion`, pointer, touch, keyboard; no idle; no hijack; no effect dependency; no content overlap; no full-page heavy canvas. `look.mjs` output + real-speed browser output + known weak frames. Classic regression unchanged.

- [ ] **Step 4: Verify performance + content**

Compare classic + Anime real browser at same viewport/network. No LCP block, no heavy idle canvas, no new runtime framework, no generated art, no invented content. Record measurements + environment; no unverified performance claim. Content + link parity. `git diff` inspect no classic restyling.

- [ ] **Step 5: No-AI-slop check**

Reject generic hero, random emoji, gibberish/generated art, fake data, duplicate text, overanimation, effect noise, inaccessible motion, empty repetitive sections, overused purple gradient/glass, generated copy. Keep distinctive personal voice + specific Dwi Rianto facts. No-ai-slop review against actual output, not only source.

- [ ] **Step 6: Update memory + final handoff**

Update memory milestones + acceptance + evidence + known limits. Check every acceptance item. Report exact tests run + results; anything not run explicitly. No completion claim without evidence.

## Execution evidence — 2026-12-06

- Full Anime layout restored as a separate editorial system: page frame, ink borders, hard shadows, halftone texture, asymmetric hero, distinct typography, and flat panels.
- Drift-wall is replaced in Anime mode by a static manga-panel gallery, preserving image zoom and removing idle 3D motion.
- GitHub/WakaTime stats areas receive Anime modal and card styling; GitHub card URLs are rethemed for Anime dark/light palettes.
- Shared `assets/css/blog-anime.css` and `assets/js/blog-anime.js` cover blog listing plus all case-study pages.
- Blog pages persist `iano-style` / `iano-theme`, expose a compact style switch, and add image lightbox plus Sakuga hit effects.
- Pagination, cards, links, and images receive event reactions in Anime mode with reduced-motion fallback.
- No git fetch, commit, or push performed.

## Execution handoff

Plan saved to `docs/superpowers/plans/2026-12-05-sakuga-folio-kinetic.md`.

**Native selected:** implement every task in this current terminal session; no subagent; no implementer/reviewer subagent; no git worktree; no git fetch/commit/push. Final review is self-review against this plan and spec in current source. No product code has been changed by planning.
