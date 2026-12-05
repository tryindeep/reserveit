import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { applyTheme, getSavedTheme, getSystemTheme } from './utils/theme'

applyTheme(getSavedTheme() ?? getSystemTheme(), false)

const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
colorScheme.addEventListener("change", (event) => {
  if (getSavedTheme() === null) {
    applyTheme(event.matches ? "black" : "normal", false);
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
