import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { useGameStore } from './store/useGameStore'
import './index.css'

if (import.meta.env.DEV) {
  ;(window as unknown as { __techlab?: typeof useGameStore }).__techlab = useGameStore
}

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
