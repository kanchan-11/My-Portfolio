import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './index.css'
import App from './App.tsx'

// Registered once here so no component has to care whether a plugin is ready.
gsap.registerPlugin(useGSAP, ScrollTrigger)
gsap.defaults({ duration: 0.6, ease: 'power3.out' })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
