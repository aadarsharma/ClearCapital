export const THEME_KEY = "theme"

// Runs before the page paints, so a dark theme never flashes light first
export const themeScript = `(function () {
  var saved;
  try { saved = localStorage.getItem("${THEME_KEY}") } catch (e) {}
  var dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
})()`
