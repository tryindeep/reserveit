// Imports a dependency used by this component.
import { StrictMode } from 'react'
// Imports a dependency used by this component.
import { createRoot } from 'react-dom/client'
// Imports a dependency used by this component.
import './index.css'
// Imports a dependency used by this component.
import App from './App.tsx'

// Performs the next step in this component’s behavior.
createRoot(document.getElementById('root')!).render(
  /* Describes this element and its attributes within the view. */<StrictMode>
    {/* Describes this element and its attributes within the view. */}<App />
  </StrictMode>,
// Closes the surrounding component expression.
)
