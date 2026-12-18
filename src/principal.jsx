import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/general.css'
import Application from './Application.jsx'

// Point d'entree : monte l'application dans la div "root" de index.html
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Application />
  </StrictMode>,
)