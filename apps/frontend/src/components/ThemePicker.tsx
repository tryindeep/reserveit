import { useRef, useState } from "react";
import { applyTheme, getSavedTheme, themes, type ThemeId } from "../utils/theme";

export function ThemePicker() {
  const [selected, setSelected] = useState<ThemeId>(getSavedTheme);
  const picker = useRef<HTMLDetailsElement>(null);

  const choose = (theme: ThemeId) => {
    setSelected(theme);
    applyTheme(theme);
    if (picker.current) picker.current.open = false;
  };

  return (
    <details className="theme-picker" ref={picker}>
      <summary aria-label={`Color theme: ${selected}. Choose a theme`} title="Choose a color theme">
        <span className="theme-picker-icon" aria-hidden="true">◉</span>
        <span className="theme-picker-label">Theme</span>
      </summary>
      <div className="theme-picker-menu" role="group" aria-label="Color themes">
        <span className="theme-picker-heading">Choose a color mood</span>
        {themes.map((theme) => (
          <button
            aria-pressed={selected === theme.id}
            className={selected === theme.id ? "selected" : ""}
            key={theme.id}
            onClick={() => choose(theme.id)}
            type="button"
          >
            <i aria-hidden="true" style={{ background: theme.swatch }} />
            <span>{theme.name}</span>
            {selected === theme.id && <b aria-hidden="true">✓</b>}
          </button>
        ))}
      </div>
    </details>
  );
}
