import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Hero from './sections/Hero'
import Work from './sections/Work'
import Projects from './sections/Projects'
import Skills from './sections/Skills'
import Studio from './sections/Studio'
import Contact from './sections/Contact'
import { profile, sections } from './data'

export default function App() {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Reading-progress hairline. Linear, because it maps 1:1 to scroll position —
      // any easing here would make it lie about where you are.
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          '[data-progress]',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
          },
        )
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <div ref={root} className="relative z-10">
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-40 border-b border-paper-edge/60 bg-paper/70 backdrop-blur-xl backdrop-saturate-150">
        <div
          data-progress
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-vermillion"
        />
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4 sm:px-10 lg:px-16">
          <a href="#top" className="display-lg text-base whitespace-nowrap">
            Kanchan <span className="hidden italic text-vermillion sm:inline">Agarwal</span>
          </a>

          <ul className="flex min-w-0 gap-5 overflow-x-auto font-mono text-xs tracking-wider [scrollbar-width:none] uppercase">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="whitespace-nowrap text-ink-soft transition-colors duration-200 hover:text-vermillion"
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="top">
        <Hero />
        <Work />
        <Projects />
        <Skills />
        <Studio />
        <Contact />
      </main>

      <footer className="border-t border-paper-edge px-6 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 font-mono text-xs tracking-wide text-ink-faint">
          <p>© {new Date().getFullYear()} Kanchan Agarwal</p>
          <p>{profile.location}</p>
        </div>
      </footer>
    </div>
  )
}
