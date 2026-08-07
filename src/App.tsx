import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import InkPen from './components/InkPen'
import Hero from './sections/Hero'
import Work from './sections/Work'
import Projects from './sections/Projects'
import Skills from './sections/Skills'
import Studio from './sections/Studio'
import Contact from './sections/Contact'
import { scrollToTarget } from './lib/motion'
import { profile, sections } from './data'

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLElement>(null)
  const [active, setActive] = useState<string | null>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // ScrollSmoother replaces the browser's scroll with a transform on
        // #smooth-content, which is what lets every scrub on the page share one
        // eased position instead of each tween smoothing its own copy of a jumpy
        // native value. The fixed header stays outside the wrapper — anything
        // position:fixed inside a transformed ancestor is no longer fixed.
        //
        // effects:true turns on data-speed / data-lag, so a parallax that is purely
        // "move slower than the page" needs no tween at all.
        const smoother = ScrollSmoother.create({
          wrapper: '#smooth-wrapper',
          content: '#smooth-content',
          smooth: 1.1,
          effects: true,
          ignoreMobileResize: true,
        })
        // Deliberately no normalizeScroll: it takes wheel and touch input away from
        // the browser and replays it on GSAP's own position, which then no longer
        // agrees with anything that moves the page by other means — a programmatic
        // window.scrollTo, find-in-page, the browser restoring a scroll position on
        // reload. Those leave the transform and the real scrollTop pointing at
        // different parts of the document, i.e. a blank screen.

        // Children mount before their parent, so every section's ScrollTrigger was
        // measured against the un-smoothed page. One refresh re-measures them all
        // now that the smoother owns the scroll.
        ScrollTrigger.refresh()

        // Reading-progress hairline. Linear, because it maps 1:1 to scroll position —
        // any easing here would make it lie about where you are.
        gsap.fromTo(
          '[data-progress]',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
          },
        )

        // The header condenses once you are past the hero: less chrome when there is
        // something to read. toggleActions rather than scrub — it is a state change
        // with two values, not a position along a range.
        gsap.to(nav.current, {
          paddingTop: 10,
          paddingBottom: 10,
          duration: 0.35,
          ease: 'ink',
          scrollTrigger: {
            start: 140,
            end: 'max',
            toggleActions: 'play none none reverse',
          },
        })

        return () => smoother.kill()
      })

      // Not inside matchMedia: knowing which section you are in is wayfinding, not
      // decoration, so it stays on when motion is turned down.
      sections.forEach((section) => {
        const el = document.getElementById(section.id)
        if (!el) return

        ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          // A section only clears itself if it is still the one showing, so the
          // order two neighbours toggle in on the same scroll event cannot matter.
          onToggle: (self) =>
            setActive((current) =>
              self.isActive ? section.id : current === section.id ? null : current,
            ),
        })
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  // One delegated handler instead of an onClick on every anchor: the nav, the hero
  // buttons, the scroll cue and the skip link all become GSAP-driven scrolls for free.
  const onInPageLink = (event: React.MouseEvent<HTMLDivElement>) => {
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]')
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return

    const hash = link.getAttribute('href')!
    // Only plain #id anchors are ours. Route hashes like #/draw must reach the router,
    // and they are not valid CSS selectors — querySelector would throw on them.
    if (!/^#[A-Za-z][\w-]*$/.test(hash)) return

    const target = document.querySelector<HTMLElement>(hash)
    if (!target) return

    event.preventDefault()
    scrollToTarget(target)
    history.replaceState(null, '', hash)

    // preventDefault also cancels the focus move a native anchor performs, which is
    // the entire point of the skip link. Put it back by hand.
    target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }

  return (
    <div ref={root} onClick={onInPageLink} className="relative z-10">
      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
      >
        Skip to content
      </a>

      {/* Outside the smooth wrapper, like the header: a fixed canvas inside a
          transformed ancestor would scroll away from the pointer. */}
      <InkPen />

      <header className="fixed inset-x-0 top-0 z-40 border-b border-paper-edge/60 bg-paper/70 backdrop-blur-xl backdrop-saturate-150">
        <div
          data-progress
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-vermillion"
        />
        <nav
          ref={nav}
          className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4 sm:px-10 lg:px-16"
        >
          <a href="#top" className="display-lg text-base whitespace-nowrap">
            Kanchan <span className="hidden italic text-vermillion sm:inline">Agarwal</span>
          </a>

          <ul className="flex min-w-0 items-center gap-5 overflow-x-auto font-mono text-xs tracking-wider [scrollbar-width:none] uppercase">
            {/* Route link, not a section — it leaves the page, so it sits apart from
                the scroll-spy list and says so with the accent colour. */}
            <li>
              <a
                href="#/draw"
                className="whitespace-nowrap rounded-full border border-vermillion px-3 py-1 text-vermillion transition-colors duration-200 hover:bg-vermillion hover:text-paper"
              >
                Draw
              </a>
            </li>
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  aria-current={active === section.id ? 'true' : undefined}
                  className={`whitespace-nowrap transition-colors duration-200 hover:text-vermillion ${
                    active === section.id ? 'text-vermillion' : 'text-ink-soft'
                  }`}
                >
                  {section.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {/* ScrollSmoother's required shape. Both elements exist even under reduced
          motion, where the smoother is never created and they are inert divs. */}
      <div id="smooth-wrapper">
        <div id="smooth-content">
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
      </div>
    </div>
  )
}
