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

        // Each marker pops once the spine reaches it
        gsap.fromTo(
          '[data-marker]',
          { scale: 0, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            stagger: 0.12,
            ease: 'back.out(2)',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: '[data-spine-track]', start: 'top 72%', once: true },
          },
        )

        // Experience items staggered entrance with clearProps
        gsap.fromTo(
          '[data-work-item]',
          { y: 30, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.7,
            stagger: 0.15,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '[data-spine-track]',
              start: 'top 75%',
              once: true,
            },
          },
        )

        // Heading drifts slightly slower than the page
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

        {/* Timeline Spine Track: Perfectly aligned dead-center line and bullet markers */}
        <div data-spine-track className="relative mt-16">
          {/* Background Guide Line: fixed at x = 7px (center at 8px) */}
          <div className="absolute top-3 bottom-3 left-[7px] w-[2px] bg-paper-edge/70" />

          {/* Scrubbed Vermillion Progress Spine: fixed at x = 7px (center at 8px) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 2 100"
            preserveAspectRatio="none"
            className="absolute top-3 bottom-3 left-[7px] h-[calc(100%-1.5rem)] w-[2px] overflow-visible"
          >
            <line
              data-spine
              x1="1"
              y1="0"
              x2="1"
              y2="100"
              className="stroke-vermillion"
              strokeWidth="2"
            />
          </svg>

          <ol className="space-y-16 pl-8">
            {experiences.map((job) => (
              <li key={job.id || job.company} data-work-item className="relative">
                {/* Bullet Dot: 16px wide, centered at x = 8px (-left-8 pulls back 32px inside pl-8 => left edge at 0px => center at 8px) */}
                <span
                  data-marker
                  aria-hidden="true"
                  className="absolute -left-8 top-1.5 h-4 w-4 rounded-full bg-vermillion ring-4 ring-paper shadow-xs"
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
