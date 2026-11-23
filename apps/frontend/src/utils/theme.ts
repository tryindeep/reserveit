export const themes = [
  { id: "forest", name: "Forest", swatch: "#63884a" },
  { id: "ocean", name: "Ocean", swatch: "#4f8798" },
  { id: "lavender", name: "Lavender", swatch: "#806b9f" },
  { id: "terracotta", name: "Terracotta", swatch: "#ad654a" },
] as const;

export type ThemeId = (typeof themes)[number]["id"];
const storageKey = "reserveit-theme";

export function getSavedTheme(): ThemeId {
  if (typeof window === "undefined") return "forest";
  const saved = window.localStorage.getItem(storageKey);
  return themes.some((theme) => theme.id === saved) ? (saved as ThemeId) : "forest";
}

export function applyTheme(theme: ThemeId) {
  document.documentElement.dataset.theme = theme;
  window.localStorage.setItem(storageKey, theme);
}
