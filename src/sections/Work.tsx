import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Reveal from '../components/Reveal'
import { splitReveal } from '../lib/motion'
import { useSiteData } from '../context/SiteDataContext'

export default function Work() {
  const root = useRef<HTMLElement>(null)
  const { siteData } = useSiteData()
  const { experiences } = siteData

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Queried off the ref rather than passed as selector text: SplitText is not a
        // gsap method, so gsap's context scoping does not reach it and a bare
        // "[data-title]" would match every section's heading at once.
        splitReveal(root.current!.querySelectorAll('[data-title]'), {
          trigger: root.current,
        })

        // The spine inks itself as you read down the section — the same way she draws
        // a guideline before filling a ring. DrawSVG rather than a scaled div: it
        // animates stroke-dashoffset, so the line grows from its own end at a constant
        // 1px width instead of a rectangle stretching. Scrubbed, so it is never ahead
        // of the reader and never behind them.
        gsap.fromTo(
          '[data-spine]',
          { drawSVG: '0% 0%' },
          {
            drawSVG: '0% 100%',
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-spine-track]',
              start: 'top 70%',
              end: 'bottom 75%',
              scrub: 0.4,
            },
          },
        )

        // Each marker pops once the spine has reached it. Never from scale(0) —
        // things that appear out of nothing read as glitches.
        gsap.utils.toArray<HTMLElement>('[data-marker]').forEach((marker) => {
          gsap.fromTo(
            marker,
            { scale: 0.4, autoAlpha: 0 },
            {
              scale: 1,
              autoAlpha: 1,
              duration: 0.45,
              ease: 'back.out(2)',
              scrollTrigger: { trigger: marker, start: 'top 72%', once: true },
            },
          )
        })

        // Heading drifts slightly slower than the page, which separates it from the
        // list without needing a rule or a box.
        gsap.fromTo(
          '[data-work-head]',
          { yPercent: 12 },
          {
            yPercent: -12,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top bottom',
              end: 'top top',
              scrub: 0.6,
            },
          },
        )
      })
    },
    { scope: root, dependencies: [experiences] },
  )

  return (
    <section ref={root} id="work" className="px-6 py-28 sm:px-10 lg:px-16">
      <Reveal className="mx-auto max-w-6xl">
        <div data-work-head>
          <p data-reveal className="eyebrow">
            01 — Experience
          </p>
          <h2 data-title className="display-lg mt-4 text-[clamp(2.25rem,5vw,3.75rem)]">
            Where the code has been running
          </h2>
        </div>

        <div data-spine-track className="relative mt-16 pl-8 sm:pl-14">
          <div className="absolute top-2 bottom-2 left-0 w-px bg-paper-edge sm:left-2" />

          {/* preserveAspectRatio="none" lets a 1×100 viewBox stretch to whatever the
              list's height turns out to be. The box is 1 user unit wide inside a 1px
              element, so the horizontal scale is exactly 1 and a strokeWidth of 1
              lands as one pixel — no vectorEffect needed.

              Deliberately no `vector-effect: non-scaling-stroke`: it resolves the dash
              pattern in screen pixels, while DrawSVG computes that pattern from the
              path's own length (100 units). The dash then repeats every 100px down a
              1500px line instead of stretching with it, and the spine renders as a
              row of ticks.

              The height is stated outright rather than implied by `top-2 bottom-2`:
              an <svg> is a replaced element, so pinning both edges does not stretch
              it — with nothing else to go on it falls back to the viewBox's aspect
              ratio and collapses to 100px tall. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1 100"
            preserveAspectRatio="none"
            className="absolute top-2 left-0 h-[calc(100%-1rem)] w-px sm:left-2"
          >
            <line
              data-spine
              x1="0.5"
              y1="0"
              x2="0.5"
              y2="100"
              className="stroke-ink"
              strokeWidth={1}
            />
          </svg>

          <ol className="space-y-16">
            {experiences.map((job) => (
              <li key={job.id || job.company} data-reveal className="relative">
                <span
                  data-marker
                  aria-hidden="true"
                  className="absolute top-2.5 -left-8 block h-2.5 w-2.5 rounded-full bg-vermillion ring-4 ring-paper sm:-left-[1.8rem]"
                />

                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="display-lg text-2xl sm:text-3xl">{job.company}</h3>
                  <span className="font-mono text-xs tracking-wider text-ink-faint">
                    {job.period}
                  </span>
                </div>

                <p className="mt-1 text-sm font-medium text-vermillion">
                  {job.role} · {job.place}
                </p>

                <ul className="mt-5 space-y-3 text-ink-soft">
                  {job.points.map((point) => (
                    <li key={point} className="flex gap-3 text-pretty">
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-ink-faint"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </section>
  )
}
