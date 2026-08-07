import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Reveal from '../components/Reveal'
import { experience } from '../data'

export default function Work() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // The spine inks itself as you read down the section — the same way she draws
        // a guideline before filling a ring. Scrubbed, so it is never ahead of the
        // reader and never behind them.
        gsap.fromTo(
          '[data-spine]',
          { scaleY: 0 },
          {
            scaleY: 1,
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

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="work" className="px-6 py-28 sm:px-10 lg:px-16">
      <Reveal className="mx-auto max-w-6xl">
        <div data-work-head>
          <p data-reveal className="eyebrow">
            01 — Experience
          </p>
          <h2 data-reveal className="display-lg mt-4 text-[clamp(2.25rem,5vw,3.75rem)]">
            Where the code has been running
          </h2>
        </div>

        <div data-spine-track className="relative mt-16 pl-8 sm:pl-14">
          <div className="absolute top-2 bottom-2 left-0 w-px bg-paper-edge sm:left-2" />
          <div
            data-spine
            className="absolute top-2 bottom-2 left-0 w-px origin-top bg-ink sm:left-2"
          />

          <ol className="space-y-16">
            {experience.map((job) => (
              <li key={job.company} data-reveal className="relative">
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
