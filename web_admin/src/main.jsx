import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import App from './App.jsx'
import DemoBanner from './demo/DemoBanner.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    {import.meta.env.VITE_DEMO_MODE === 'true' && <DemoBanner />}
  </StrictMode>,
)
