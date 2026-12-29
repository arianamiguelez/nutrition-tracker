import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/caprasimo'
import '@fontsource-variable/dm-sans'
import './App.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
