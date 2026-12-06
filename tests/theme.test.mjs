import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const indexHtml = fs.readFileSync(new URL("index.html", root), "utf8");
const themeSource = fs.readFileSync(new URL("assets/js/theme.js", root), "utf8");

function createElement(name = "element") {
  const attributes = new Map();
  return {
    name,
    attributes,
    listeners: new Map(),
    className: "",
    setAttribute(key, value) { attributes.set(key, String(value)); },
    getAttribute(key) { return attributes.has(key) ? attributes.get(key) : null; },
    removeAttribute(key) { attributes.delete(key); },
    addEventListener(type, listener) {
      const listeners = this.listeners.get(type) || [];
      listeners.push(listener);
      this.listeners.set(type, listeners);
    },
    querySelector() { return this.icon || null; },
    click() {
      for (const listener of this.listeners.get("click") || []) listener();
    },
  };
}

function readSaved(storage, key) {
  if (typeof storage.getItem === "function") return storage.getItem(key);
  return Object.prototype.hasOwnProperty.call(storage, key) ? storage[key] : null;
}

function extractPrePaint() {
  const match = indexHtml.match(/<script>\s*([\s\S]*?)\s*<\/script>/);
  assert.ok(match, "inline pre-paint script must exist");
  return match[1];
}

function runPrePaint({ storage = {}, theme, style } = {}) {
  const documentElement = createElement("html");
  const safeStorage = storage;
  const localStorage = {
    getItem(key) {
      if (key === "iano-theme" && theme !== undefined) return theme;
      if (key === "iano-style" && style !== undefined) return style;
      return readSaved(safeStorage, key);
    },
  };
  const context = vm.createContext({ document: { documentElement }, localStorage });
  vm.runInContext(extractPrePaint(), context);
  return documentElement;
}

function createThemeHarness({ savedTheme = null, savedStyle = null, storageThrows = false } = {}) {
  const values = new Map();
  if (savedTheme !== null) values.set("iano-theme", savedTheme);
  if (savedStyle !== null) values.set("iano-style", savedStyle);
  const writes = [];
  const removals = [];
  const documentElement = createElement("html");
  const metaThemeColor = createElement("meta");
  metaThemeColor.setAttribute("name", "theme-color");
  metaThemeColor.setAttribute("content", "#1e1e24");
  const button = createElement("button");
  const icon = createElement("i");
  button.icon = icon;
  const styleButton = createElement("button");
  const styleIcon = createElement("i");
  styleButton.icon = styleIcon;
  const localStorage = {
    getItem(key) {
      if (storageThrows) throw new Error("read denied");
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      writes.push([key, String(value)]);
      if (storageThrows) throw new Error("write denied");
      values.set(key, String(value));
    },
    removeItem(key) {
      removals.push(key);
      if (storageThrows) throw new Error("remove denied");
      values.delete(key);
    },
  };
  const document = {
    documentElement,
    querySelector(selector) { return selector === 'meta[name="theme-color"]' ? metaThemeColor : null; },
    getElementById(id) {
      if (id === "themeTgl") return button;
      if (id === "styleTgl") return styleButton;
      return null;
    },
  };
  const context = vm.createContext({ document, localStorage });
  vm.runInContext(themeSource, context);
  return { context, documentElement, button, icon, styleButton, styleIcon, metaThemeColor, values, writes, removals };
}

test("classic-dark-default-when-no-saved-theme", () => {
  const prePaint = runPrePaint({ storage: {} });
  assert.equal(prePaint.getAttribute("data-theme"), "dark");
  assert.equal(prePaint.getAttribute("data-style"), "classic");
  const harness = createThemeHarness();
  assert.equal(harness.documentElement.getAttribute("data-theme"), "dark");
  assert.equal(harness.documentElement.getAttribute("data-style"), "classic");
  assert.notEqual(harness.documentElement.getAttribute("data-theme"), "light");
});

test("classic-light-pre-paint", () => {
  const prePaint = runPrePaint({ storage: {}, theme: "light" });
  assert.equal(prePaint.getAttribute("data-theme"), "light");
  const harness = createThemeHarness({ savedTheme: "light" });
  assert.equal(harness.documentElement.getAttribute("data-theme"), "light");
});

test("unknown-saved-theme-falls-back-dark", () => {
  const prePaint = runPrePaint({ storage: {}, theme: "unknown" });
  assert.equal(prePaint.getAttribute("data-theme"), "dark");
  const harness = createThemeHarness({ savedTheme: "unknown" });
  assert.equal(harness.documentElement.getAttribute("data-theme"), "dark");
});

test("storage-read-failure-is-safe", () => {
  const throwingStorage = { getItem() { throw new Error("read denied"); } };
  assert.doesNotThrow(() => runPrePaint({ storage: throwingStorage }));
  assert.equal(runPrePaint({ storage: throwingStorage }).getAttribute("data-theme"), "dark");
  assert.equal(runPrePaint({ storage: throwingStorage }).getAttribute("data-style"), "classic");
  const harness = createThemeHarness({ storageThrows: true });
  assert.equal(harness.documentElement.getAttribute("data-theme"), "dark");
  assert.equal(harness.documentElement.getAttribute("data-style"), "classic");
});

test("classic-toggle-persists-light-and-dark", () => {
  const harness = createThemeHarness();
  harness.button.click();
  assert.equal(harness.documentElement.getAttribute("data-theme"), "light");
  assert.deepEqual(harness.writes.at(-1), ["iano-theme", "light"]);
  harness.button.click();
  assert.equal(harness.documentElement.getAttribute("data-theme"), "dark");
  assert.deepEqual(harness.writes.at(-1), ["iano-theme", "dark"]);
});

test("classic-storage-write-failure-is-safe", () => {
  const harness = createThemeHarness({ storageThrows: true });
  assert.doesNotThrow(() => harness.button.click());
  assert.equal(harness.documentElement.getAttribute("data-theme"), "light");
});

test("classic-aria-and-icon-update", () => {
  const harness = createThemeHarness();
  assert.equal(harness.button.getAttribute("aria-label"), "Switch to light theme");
  assert.equal(harness.icon.className, "bx bx-sun");
  harness.button.click();
  assert.equal(harness.button.getAttribute("aria-label"), "Switch to dark theme");
  assert.equal(harness.icon.className, "bx bx-moon");
});

test("classic-no-style-attribute-required", () => {
  assert.equal(indexHtml.match(/<html[^>]*data-style="anime"/), null);
  const harness = createThemeHarness();
  assert.notEqual(harness.documentElement.getAttribute("data-style"), "anime");
});

test("style-and-color-are-independent", () => {
  const combinations = [
    ["classic", "dark"], ["classic", "light"], ["anime", "dark"], ["anime", "light"],
  ];
  for (const [style, color] of combinations) {
    const harness = createThemeHarness({ savedStyle: style, savedTheme: color });
    assert.equal(harness.documentElement.getAttribute("data-style"), style);
    assert.equal(harness.documentElement.getAttribute("data-theme"), color);
  }

  const harness = createThemeHarness({ savedStyle: "anime", savedTheme: "light" });
  harness.styleButton.click();
  assert.equal(harness.documentElement.getAttribute("data-style"), "classic");
  assert.equal(harness.documentElement.getAttribute("data-theme"), "light");
  assert.deepEqual(harness.writes.at(-1), ["iano-style", "classic"]);
  harness.button.click();
  assert.equal(harness.documentElement.getAttribute("data-style"), "classic");
  assert.equal(harness.documentElement.getAttribute("data-theme"), "dark");
  assert.deepEqual(harness.writes.at(-1), ["iano-theme", "dark"]);
  assert.equal(harness.writes.filter(([key]) => key === "iano-style").length, 1);
  assert.equal(harness.writes.filter(([key]) => key === "iano-theme").length, 1);
});

test("anime-pre-paint-restores-saved-style-and-color", () => {
  const storage = { "iano-style": "anime", "iano-theme": "light" };
  const prePaint = runPrePaint({ storage });
  assert.equal(prePaint.getAttribute("data-style"), "anime");
  assert.equal(prePaint.getAttribute("data-theme"), "light");
  const harness = createThemeHarness({ savedStyle: "anime", savedTheme: "light" });
  assert.equal(harness.documentElement.getAttribute("data-style"), "anime");
  assert.equal(harness.documentElement.getAttribute("data-theme"), "light");
});

test("classic-pre-paint-preserves-existing-theme-key", () => {
  const prePaint = runPrePaint({ storage: { "iano-theme": "light" } });
  assert.equal(prePaint.getAttribute("data-style"), "classic");
  assert.equal(prePaint.getAttribute("data-theme"), "light");
  const harness = createThemeHarness({ savedTheme: "light" });
  assert.equal(harness.documentElement.getAttribute("data-style"), "classic");
  assert.equal(harness.documentElement.getAttribute("data-theme"), "light");
});

test("unknown-style-falls-back-classic", () => {
  for (const savedStyle of [null, undefined, "", "unknown", "anime-dark", "ANIME"]) {
    const prePaint = runPrePaint({ storage: savedStyle === null ? {} : {}, style: savedStyle });
    assert.equal(prePaint.getAttribute("data-style"), "classic");
    assert.equal(createThemeHarness({ savedStyle }).documentElement.getAttribute("data-style"), "classic");
  }
  const { context } = createThemeHarness();
  assert.equal(context.resolveStyle("unknown"), "classic");
  assert.equal(context.resolveStyle(""), "classic");
  assert.equal(context.resolveStyle(null), "classic");
  assert.equal(context.resolveStyle("ANIME"), "classic");
});

test("unknown-color-falls-back-dark", () => {
  for (const savedTheme of [null, undefined, "", "unknown", "DARK"]) {
    assert.equal(createThemeHarness({ savedTheme }).documentElement.getAttribute("data-theme"), "dark");
  }
  const { context } = createThemeHarness();
  assert.equal(context.resolveTheme("unknown"), "dark");
  assert.equal(context.resolveTheme(""), "dark");
  assert.equal(context.resolveTheme(null), "dark");
  assert.equal(context.resolveTheme("DARK"), "dark");
  assert.equal(context.resolveTheme("light"), "light");
});

test("storage-read-and-write-failure-safe", () => {
  const harness = createThemeHarness({ storageThrows: true });
  assert.doesNotThrow(() => harness.styleButton.click());
  assert.equal(harness.documentElement.getAttribute("data-style"), "anime");
  assert.doesNotThrow(() => harness.button.click());
  assert.equal(harness.documentElement.getAttribute("data-theme"), "light");
  assert.equal(harness.styleButton.getAttribute("aria-pressed"), "true");
  assert.equal(harness.button.getAttribute("aria-label"), "Switch to dark theme");
});

test("storage-read-failure-uses-classic-dark", () => {
  const harness = createThemeHarness({ storageThrows: true });
  assert.equal(harness.documentElement.getAttribute("data-style"), "classic");
  assert.equal(harness.documentElement.getAttribute("data-theme"), "dark");
  const throwing = { getItem() { throw new Error("denied"); } };
  assert.equal(harness.context.readStored(throwing, "iano-style"), null);
  assert.equal(harness.context.readStored(throwing, "iano-theme"), null);
});

test("storage-write-failure-still-applies-state", () => {
  const harness = createThemeHarness({ storageThrows: true });
  assert.doesNotThrow(() => harness.styleButton.click());
  assert.equal(harness.documentElement.getAttribute("data-style"), "anime");
  assert.doesNotThrow(() => harness.button.click());
  assert.equal(harness.documentElement.getAttribute("data-theme"), "light");
});

test("style-persisted-separately-from-color", () => {
  const harness = createThemeHarness({ savedTheme: "light" });
  harness.styleButton.click();
  assert.deepEqual(harness.writes, [["iano-style", "anime"]]);
  assert.equal(harness.values.get("iano-theme"), "light");
  harness.button.click();
  assert.deepEqual(harness.writes.at(-1), ["iano-theme", "dark"]);
  assert.equal(harness.writes.filter(([key]) => key === "iano-style").length, 1);
  assert.equal(harness.values.get("iano-style"), "anime");
});

test("classic-dark-alias-remains-compatible", () => {
  const explicit = createThemeHarness({ savedTheme: "dark" });
  assert.equal(explicit.documentElement.getAttribute("data-theme"), "dark");
  const absent = createThemeHarness({ savedTheme: null });
  assert.equal(absent.documentElement.getAttribute("data-theme"), "dark");
  const prePaint = runPrePaint({ storage: {}, theme: "dark" });
  assert.equal(prePaint.getAttribute("data-theme"), "dark");
});

test("aria-style-state-matches-actual-state", () => {
  const harness = createThemeHarness();
  assert.equal(harness.styleButton.getAttribute("aria-pressed"), "false");
  assert.equal(harness.styleButton.getAttribute("aria-label"), "Anime style off");
  harness.styleButton.click();
  assert.equal(harness.documentElement.getAttribute("data-style"), "anime");
  assert.equal(harness.styleButton.getAttribute("aria-pressed"), "true");
  assert.equal(harness.styleButton.getAttribute("aria-label"), "Anime style on");
  harness.styleButton.click();
  assert.equal(harness.styleButton.getAttribute("aria-pressed"), "false");
});

test("no-js-classic-dark-html", () => {
  assert.equal(indexHtml.match(/<html[^>]*data-style="anime"/), null);
  assert.equal(indexHtml.includes("data-theme=\"light\""), false);
  assert.match(indexHtml, /<button class="theme-tgl" id="styleTgl" type="button"/);
  assert.match(indexHtml, /id="styleTgl"[^>]*aria-pressed="false"/);
});

test("theme-color-meta-matches-active-palette-without-changing-classic", () => {
  const harness = createThemeHarness();
  assert.equal(harness.metaThemeColor.getAttribute("content"), "#1e1e24");
  harness.button.click();
  assert.equal(harness.metaThemeColor.getAttribute("content"), "#1e1e24");
  harness.styleButton.click();
  assert.equal(harness.documentElement.getAttribute("data-style"), "anime");
  assert.equal(harness.metaThemeColor.getAttribute("content"), harness.documentElement.getAttribute("data-theme") === "light" ? "#f6f3ec" : "#14161f");
  harness.button.click();
  assert.equal(harness.metaThemeColor.getAttribute("content"), harness.documentElement.getAttribute("data-theme") === "light" ? "#f6f3ec" : "#14161f");
  harness.styleButton.click();
  assert.equal(harness.metaThemeColor.getAttribute("content"), "#1e1e24");
});
