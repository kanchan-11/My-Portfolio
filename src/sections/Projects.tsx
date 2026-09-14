import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Reveal from '../components/Reveal'
import { splitReveal } from '../lib/motion'
import { useSiteData } from '../context/SiteDataContext'

export default function Projects() {
  const root = useRef<HTMLElement>(null)
  const { siteData } = useSiteData()
  const { projects } = siteData

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const title = splitReveal(root.current!.querySelectorAll('[data-title]'), {
          trigger: root.current,
        })
        return () => title.revert()
      })

      // Desktop turns the project list on its side: the section pins and vertical
      // scroll drives the row sideways. Below lg the row is just a stack, because a
      // pinned horizontal rail on a phone fights the browser's own scroll.
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const track = root.current!.querySelector<HTMLElement>('[data-track]')!
        const wrap = root.current!.querySelector<HTMLElement>('[data-rail]')!

        // Measured in a function so ScrollTrigger can re-read it on refresh instead
        // of baking in a width that goes stale the moment the window resizes.
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 96)

        // Cards are sized in vw so the row always overflows, but if a viewport ever
        // does fit the whole rail there is nothing to pin for — leave it a plain row.
        if (distance() === 0) return

        const rail = gsap.to(track, {
          x: () => -distance(),
          ease: 'none', // Required: any other ease desyncs scroll position from x.
          scrollTrigger: {
            trigger: wrap,
            pin: true,
            pinType: 'transform',
            scrub: 1,
            start: 'top top',
            end: () => `+=${distance()}`,
            invalidateOnRefresh: true,
            // Let go anywhere in the rail and it settles on a card rather than
            // leaving two half-cards on screen. The snap only runs once scrolling
            // has actually stopped, so it never fights an in-progress gesture.
            snap: {
              snapTo: projects.length > 1 ? 1 / (projects.length - 1) : 0,
              duration: { min: 0.2, max: 0.5 },
              delay: 0.1,
              ease: 'power1.inOut',
            },
          },
        })

        // Each card turns to face the reader as it crosses the middle of the screen,
        // then away again — driven by the rail's own progress, not by page scroll.
        gsap.utils.toArray<HTMLElement>('[data-card]').forEach((card) => {
          gsap.fromTo(
            card,
            { rotationY: 14, scale: 0.93 },
            {
              rotationY: -14,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                containerAnimation: rail,
                trigger: card,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          )
        })

        return () => rail.kill()
      })
    },
    { scope: root, dependencies: [projects] },
  )

  return (
    <section ref={root} id="projects" className="py-28">
      <Reveal className="mx-auto max-w-6xl px-6 sm:px-10 lg:px-16">
        <p data-reveal className="eyebrow">
          02 — Selected projects
        </p>
        <h2 data-title className="display-lg mt-4 text-[clamp(2.25rem,5vw,3.75rem)]">
          Things built end to end
        </h2>
      </Reveal>

      <div
        data-rail
        className="mt-16 lg:flex lg:h-svh lg:items-center lg:overflow-hidden"
        style={{ perspective: '1400px' }}
      >
        <div
          data-track
          className="flex flex-col gap-6 px-6 sm:px-10 lg:flex-row lg:flex-nowrap lg:gap-10 lg:px-16"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {projects.map((project, i) => (
            <article
              key={project.id || project.name}
              data-card
              className="flex flex-col rounded-2xl border border-paper-edge bg-paper-deep/50 p-8 backdrop-blur-sm lg:w-[46vw] lg:shrink-0 lg:p-12"
              style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
            >
              <div className="mb-10 flex items-baseline justify-between gap-6">
                <span className="display-lg text-5xl text-paper-edge lg:text-7xl">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="font-mono text-xs tracking-wider text-ink-faint">
                  {project.year}
                </span>
              </div>

              <h3 className="display-lg text-3xl lg:text-5xl">{project.name}</h3>
              <p className="mt-5 max-w-prose leading-relaxed text-ink-soft text-pretty lg:text-lg">
                {project.blurb}
              </p>

              <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 border-t border-paper-edge pt-8">
                {project.stack.map((tech) => (
                  <li key={tech} className="font-mono text-[0.7rem] tracking-wide text-ink-faint">
                    {tech}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
