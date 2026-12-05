export const themes = [
  { id: "normal", name: "Normal", swatch: "#f1eee6" },
  { id: "black", name: "Black", swatch: "#090a0b" },
] as const;

export type ThemeId = (typeof themes)[number]["id"];
const storageKey = "reserveit-theme";

export function getSavedTheme(): ThemeId | null {
  if (typeof window === "undefined") return null;
  const saved = window.localStorage.getItem(storageKey);
  return themes.find((theme) => theme.id === saved)?.id ?? null;
}

export function getSystemTheme(): ThemeId {
  return typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "black"
    : "normal";
}

export function applyTheme(theme: ThemeId, persist = true) {
  document.documentElement.dataset.theme = theme;
  if (persist) window.localStorage.setItem(storageKey, theme);
}
