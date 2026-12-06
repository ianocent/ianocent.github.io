(function () {
  const root = document.documentElement;
  const themeButton = document.getElementById("themeTgl");
  const styleButton = document.getElementById("styleTgl");
  const THEME_KEY = "iano-theme";
  const STYLE_KEY = "iano-style";

  function resolveStyle(value) { return value === "anime" ? "anime" : "classic"; }
  function resolveTheme(value) { return value === "light" ? "light" : "dark"; }

  function readStored(storage, key) {
    try { return storage ? storage.getItem(key) : null; } catch (e) { return null; }
  }

  function getStorage() {
    try { return globalThis.localStorage || null; } catch (e) { return null; }
  }

  function writeStored(key, value) {
    try {
      const storage = getStorage();
      if (storage) storage.setItem(key, value);
    } catch (e) {}
  }

  function syncControls() {
    const style = root.getAttribute("data-style") === "anime" ? "anime" : "classic";
    const theme = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    if (themeButton) {
      const icon = themeButton.querySelector("i");
      if (icon) icon.className = theme === "light" ? "bx bx-moon" : "bx bx-sun";
      themeButton.setAttribute("aria-label", theme === "light" ? "Switch to dark theme" : "Switch to light theme");
    }
    if (styleButton) {
      const icon = styleButton.querySelector("i");
      if (icon) icon.className = "bx bx-mask";
      styleButton.setAttribute("aria-pressed", style === "anime" ? "true" : "false");
      styleButton.setAttribute("aria-label", style === "anime" ? "Anime style on" : "Anime style off");
    }
  }

  function setThemeColor(style, theme) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const key = style + "-" + theme;
    const color = key === "anime-light" ? "#f6f3ec"
      : key === "anime-dark" ? "#14161f"
      : "#1e1e24";
    meta.setAttribute("content", color);
  }

  function apply(style, theme) {
    const resolvedStyle = resolveStyle(style);
    const resolvedTheme = resolveTheme(theme);
    root.setAttribute("data-style", resolvedStyle);
    root.setAttribute("data-theme", resolvedTheme);
    setThemeColor(resolvedStyle, resolvedTheme);
    syncControls();

    const statsTheme = resolvedStyle === "anime"
      ? (resolvedTheme === "light"
        ? { bg: "f2efe5", title: "17182b", text: "55596b", icon: "a5123e" }
        : { bg: "151725", title: "f5f1df", text: "c2c4d2", icon: "ff557c" })
      : null;
    ["gitStatsCard", "gitLangsCard"].forEach(function (id) {
      if (typeof document.getElementById !== "function") return;
      const img = document.getElementById(id);
      if (!img || !statsTheme) return;
      try {
        const url = new URL(img.src);
        url.searchParams.set("bg_color", statsTheme.bg);
        url.searchParams.set("title_color", statsTheme.title);
        url.searchParams.set("text_color", statsTheme.text);
        url.searchParams.set("icon_color", statsTheme.icon);
        url.searchParams.set("hide_border", "true");
        img.src = url.toString();
      } catch (e) {}
    });

    if (typeof document.dispatchEvent === "function" && typeof CustomEvent === "function") {
      document.dispatchEvent(new CustomEvent("iano:style-change", { detail: { style: resolvedStyle, theme: resolvedTheme } }));
    }
  }

  const storage = getStorage();
  apply(resolveStyle(readStored(storage, STYLE_KEY)), resolveTheme(readStored(storage, THEME_KEY)));

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(root.getAttribute("data-style"), nextTheme);
      writeStored(THEME_KEY, nextTheme);
    });
  }

  if (styleButton) {
    styleButton.addEventListener("click", () => {
      const nextStyle = root.getAttribute("data-style") === "anime" ? "classic" : "anime";
      apply(nextStyle, root.getAttribute("data-theme"));
      writeStored(STYLE_KEY, nextStyle);
    });
  }

  globalThis.apply = apply;
  globalThis.resolveStyle = resolveStyle;
  globalThis.resolveTheme = resolveTheme;
  globalThis.readStored = readStored;
})();
