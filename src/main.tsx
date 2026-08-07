import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { SplitText } from 'gsap/SplitText'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { CustomEase } from 'gsap/CustomEase'
import './index.css'
import Root from './Root.tsx'

// Registered once here so no component has to care whether a plugin is ready.
// ScrollTrigger is registered before ScrollSmoother because the smoother is built
// on top of it and reads its config at creation time.
gsap.registerPlugin(
  useGSAP,
  ScrollTrigger,
  ScrollSmoother,
  ScrollToPlugin,
  SplitText,
  DrawSVGPlugin,
  CustomEase,
)

// The same two curves index.css uses, so a transition written in CSS and a tween
// written in JS decelerate identically. One vocabulary of motion, two syntaxes.
CustomEase.create('ink', '0.23,1,0.32,1')
CustomEase.create('inkInOut', '0.77,0,0.175,1')

gsap.defaults({ duration: 0.6, ease: 'ink' })

// Mobile browsers fire a resize every time the URL bar slides away. Refreshing on
// that would re-measure every pin mid-scroll, which reads as a stutter.
ScrollTrigger.config({ ignoreMobileResize: true })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
