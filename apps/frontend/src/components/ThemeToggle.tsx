import { useEffect, useState } from "react";
import { applyTheme, getSavedTheme, getSystemTheme, type ThemeId } from "../utils/theme";

export function ThemeToggle() {
  const [selected, setSelected] = useState<ThemeId>(() => getSavedTheme() ?? getSystemTheme());

  useEffect(() => {
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = (event: MediaQueryListEvent) => {
      if (getSavedTheme() === null) {
        const theme = event.matches ? "black" : "normal";
        setSelected(theme);
        applyTheme(theme, false);
      }
    };
    colorScheme.addEventListener("change", updateSystemTheme);
    return () => colorScheme.removeEventListener("change", updateSystemTheme);
  }, []);

  const toggleTheme = () => {
    const theme: ThemeId = selected === "normal" ? "black" : "normal";
    setSelected(theme);
    applyTheme(theme);
  };

  return (
    <button
      aria-label={`Switch to ${selected === "normal" ? "Black" : "Normal"} theme`}
      aria-pressed={selected === "black"}
      className="appearance-toggle"
      onClick={toggleTheme}
      title={`Switch to ${selected === "normal" ? "Black" : "Normal"} theme`}
      type="button"
    >
      <span aria-hidden="true">{selected === "black" ? "☾" : "☀"}</span>
    </button>
  );
}
