import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import MandalaCompass from './MandalaCompass'
import type { ProjectItem } from '../types/content'

interface HorizontalProjectsRailProps {
  projects: ProjectItem[]
}

export default function HorizontalProjectsRail({ projects }: HorizontalProjectsRailProps) {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const compass = useRef<SVGSVGElement>(null)
  const progressText = useRef<HTMLSpanElement>(null)
  const progressBar = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Desktop Pinned Horizontal Rail
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const rootEl = root.current
        const trackEl = track.current
        const compassEl = compass.current
        const progressBarEl = progressBar.current
        if (!rootEl || !trackEl) return

        // Clean up any existing trigger with this ID to prevent duplicate pin-spacers
        ScrollTrigger.getById('horizontal-rail')?.kill(true)

        // Travel distance calculation
        const getDistance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth + 96)

        // Single master timeline for horizontal travel
        const tl = gsap.timeline({
          id: 'horizontal-rail-tl',
          scrollTrigger: {
            id: 'horizontal-rail',
            trigger: rootEl,
            pin: true,
            scrub: 1,
            start: 'top top',
            end: () => `+=${getDistance()}`,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (progressText.current) {
                progressText.current.textContent = `${Math.round(self.progress * 100)}%`
              }
            },
          },
        })

        // Track movement (ease must be "none" for 1:1 scroll synchronization)
        tl.to(
          trackEl,
          {
            x: () => -getDistance(),
            ease: 'none',
          },
          0,
        )

        // Mandala compass 360 rotation
        if (compassEl) {
          tl.to(
            compassEl,
            {
              rotation: 360,
              ease: 'none',
            },
            0,
          )
        }

        // Horizontal reading progress line
        if (progressBarEl) {
          tl.to(
            progressBarEl,
            {
              scaleX: 1,
              ease: 'none',
            },
            0,
          )
        }

        // Parallax offset on large exhibit numbers
        tl.to(
          '[data-parallax-number]',
          {
            xPercent: -30,
            ease: 'none',
          },
          0,
        )
      })

      // Global header entrance for all viewports
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const rootEl = root.current
        if (!rootEl) return

        gsap.fromTo(
          '[data-rail-badge]',
          { opacity: 0, y: 12, scale: 0.9 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.5,
            ease: 'back.out(1.7)',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: rootEl,
              start: 'top 85%',
              once: true,
            },
          },
        )

        gsap.fromTo(
          '[data-rail-title]',
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: rootEl,
              start: 'top 85%',
              once: true,
            },
          },
        )

        gsap.fromTo(
          '[data-rail-hud]',
          { opacity: 0, scale: 0.9, x: 20 },
          {
            opacity: 1,
            scale: 1,
            x: 0,
            duration: 0.6,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: rootEl,
              start: 'top 80%',
              once: true,
            },
          },
        )
      })

      // Mobile / Tablet vertical layout
      mm.add('(max-width: 1023px)', () => {
        gsap.utils.toArray<HTMLElement>('[data-project-card]').forEach((card) => {
          gsap.fromTo(
            card,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.6,
              ease: 'ink',
              scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                once: true,
              },
            },
          )
        })
      })
    },
    { scope: root, dependencies: [projects] },
  )

  return (
    <section
      ref={root}
      id="projects-gallery"
      className="relative w-full max-w-full overflow-x-clip border-t border-paper-edge bg-paper-deep/30 py-20 lg:py-0 lg:h-screen lg:min-h-[640px] lg:overflow-hidden"
    >
      {/* Top Reading Progress Bar */}
      <div className="absolute top-0 inset-x-0 h-0.5 bg-paper-edge/40 z-20 hidden lg:block">
        <div
          ref={progressBar}
          className="h-full w-full bg-vermillion origin-left scale-x-0"
          style={{ willChange: 'transform' }}
        />
      </div>

      {/* Content wrapper */}
      <div className="relative flex h-full flex-col justify-between pt-6 pb-12 lg:pt-24 lg:pb-10">
        {/* Rail Top Header & HUD */}
        <div className="mx-auto flex w-full max-w-7xl items-end justify-between px-6 sm:px-10 lg:px-16 mb-8 lg:mb-0 shrink-0">
          <div>
            <div
              data-rail-badge
              className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper px-3 py-1 font-mono text-[0.7rem] text-vermillion uppercase tracking-wider shadow-xs"
            >
              <span>03 / HORIZONTAL GALLERY</span>
              <span className="hidden sm:inline text-ink-faint">· Pinned Exhibition</span>
            </div>
            <h2 data-rail-title className="display-lg mt-3 text-3xl sm:text-4xl lg:text-5xl">
              Featured Systems & Architecture
            </h2>
          </div>

          {/* Real-time Mandala Compass HUD (visible on desktop) */}
          <div
            data-rail-hud
            className="hidden lg:flex items-center gap-4 rounded-2xl border border-paper-edge/80 bg-paper/90 px-4 py-2 shadow-sm backdrop-blur-md"
          >
            <div className="text-right">
              <p className="font-mono text-[0.65rem] tracking-widest text-ink-faint uppercase">
                Rail Progress
              </p>
              <span ref={progressText} className="font-mono text-sm font-semibold text-vermillion">
                0%
              </span>
            </div>
            <MandalaCompass ref={compass} size={42} />
          </div>
        </div>

        {/* Horizontal Track Container */}
        <div
          ref={track}
          className="flex flex-col gap-8 px-6 sm:px-10 lg:flex-row lg:flex-nowrap lg:items-center lg:gap-10 lg:px-16 my-auto"
          style={{ willChange: 'transform' }}
        >
          {projects.map((project, idx) => (
            <article
              key={project.id || project.name}
              data-project-card
              className="group relative flex flex-col justify-between rounded-3xl border border-paper-edge bg-paper p-8 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-vermillion/40 hover:shadow-xl lg:h-[54vh] lg:min-h-[380px] lg:max-h-[520px] lg:w-[42vw] lg:min-w-[420px] lg:max-w-[580px] lg:shrink-0 lg:p-10 overflow-hidden"
            >
              {/* Card Header */}
              <div>
                <div className="flex items-baseline justify-between border-b border-paper-edge/70 pb-4">
                  <div className="flex items-baseline gap-3">
                    <span
                      data-parallax-number
                      className="font-serif text-3xl sm:text-5xl text-paper-edge group-hover:text-vermillion/70 transition-colors inline-block will-change-transform"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-mono text-xs tracking-wider text-ink-faint">
                      EXHIBIT {idx + 1}
                    </span>
                  </div>
                  <span className="rounded-full bg-paper-deep px-3 py-1 font-mono text-xs text-ink-soft">
                    {project.year}
                  </span>
                </div>

                {/* Project Title & Blurb */}
                <h3 className="display-lg mt-5 text-2xl sm:text-3xl text-ink group-hover:text-vermillion transition-colors">
                  {project.name}
                </h3>
                <p className="mt-3.5 text-sm leading-relaxed text-ink-soft text-pretty lg:text-base line-clamp-4">
                  {project.blurb}
                </p>
              </div>

              {/* Card Footer: Tech Chips & Action Link */}
              <div className="mt-6 pt-4 border-t border-paper-edge/60">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-paper-edge/80 bg-paper-deep/60 px-2.5 py-0.5 font-mono text-[0.7rem] text-ink-soft group-hover:border-vermillion/30 transition-colors"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.stack.length > 4 && (
                      <span className="rounded-full bg-paper-edge/50 px-2 py-0.5 font-mono text-[0.68rem] text-ink-faint">
                        +{project.stack.length - 4}
                      </span>
                    )}
                  </div>

                  <a
                    href="/projects"
                    className="inline-flex items-center gap-1 font-mono text-xs font-medium text-vermillion hover:translate-x-1 transition-transform"
                  >
                    <span>Inspect Specs</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            </article>
          ))}

          {/* Trailing Finale Card linking to the full archive */}
          <div
            data-project-card
            className="flex flex-col justify-center rounded-3xl border border-dashed border-vermillion/40 bg-paper/70 p-8 text-center lg:h-[54vh] lg:min-h-[380px] lg:max-h-[520px] lg:w-[30vw] lg:min-w-[320px] lg:shrink-0 lg:p-10"
          >
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-paper-deep border border-paper-edge text-vermillion shadow-xs">
              <MandalaCompass size={34} />
            </div>
            <h3 className="display-lg text-2xl text-ink">Comprehensive Index</h3>
            <p className="mt-2 text-xs text-ink-soft leading-relaxed max-w-xs mx-auto">
              Explore the full repository of cloud workflows, database schemas, and microservice architectures.
            </p>
            <div className="mt-6">
              <a href="/projects" className="btn btn-solid text-xs inline-flex">
                View All {projects.length} Projects →
              </a>
            </div>
          </div>
        </div>

        {/* Rail Bottom Cue */}
        <div className="hidden lg:flex mx-auto w-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-16 font-mono text-[0.68rem] text-ink-faint shrink-0">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-vermillion" />
            Scroll vertically to traverse horizontal gallery
          </span>
          <a
            href="/projects"
            className="text-ink transition-colors hover:text-vermillion uppercase tracking-wider"
          >
            All Projects Catalogue →
          </a>
        </div>
      </div>
    </section>
  )
}
