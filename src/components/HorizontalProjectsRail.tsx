import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import MandalaCompass from './MandalaCompass'
import type { ProjectItem } from '../types/content'

interface HorizontalProjectsRailProps {
  projects: ProjectItem[]
}

export default function HorizontalProjectsRail({ projects }: HorizontalProjectsRailProps) {
  const root = useRef<HTMLElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const compass = useRef<SVGSVGElement>(null)
  const progressText = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Desktop Pinned Horizontal Rail
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const trackEl = track.current
        const wrapEl = wrap.current
        const compassEl = compass.current
        if (!trackEl || !wrapEl) return

        // Calculate total horizontal travel distance dynamically
        const getDistance = () => Math.max(0, trackEl.scrollWidth - window.innerWidth + 120)

        // Horizontal rail tween - CRITICAL: ease must be "none" for 1:1 scroll mapping
        const railTween = gsap.to(trackEl, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: wrapEl,
            pin: true,
            pinType: 'transform',
            scrub: 1,
            start: 'top top',
            end: () => `+=${getDistance()}`,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (progressText.current) {
                const pct = Math.round(self.progress * 100)
                progressText.current.textContent = `${pct}%`
              }
            },
          },
        })

        // Spin the Mandala compass proportionally to horizontal travel
        if (compassEl) {
          gsap.to(compassEl, {
            rotation: 360,
            ease: 'none',
            scrollTrigger: {
              trigger: wrapEl,
              start: 'top top',
              end: () => `+=${getDistance()}`,
              scrub: 1,
            },
          })
        }

        // 3D Card Yaw & Perspective linked to the horizontal rail via containerAnimation
        gsap.utils.toArray<HTMLElement>('[data-project-card]').forEach((card) => {
          gsap.fromTo(
            card,
            { rotationY: 10, scale: 0.95, opacity: 0.85 },
            {
              rotationY: -10,
              scale: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                containerAnimation: railTween,
                trigger: card,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            },
          )
        })

        return () => {
          railTween.kill()
        }
      })

      // Mobile/Tablet: Vertical ScrollTrigger batch entrance for cards
      mm.add('(max-width: 1023px)', () => {
        gsap.utils.toArray<HTMLElement>('[data-project-card]').forEach((card) => {
          gsap.fromTo(
            card,
            { y: 30, opacity: 0 },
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
      className="relative border-t border-paper-edge bg-paper-deep/30 py-20 lg:py-0"
    >
      {/* Pinned rail container */}
      <div
        ref={wrap}
        className="relative lg:flex lg:h-screen lg:flex-col lg:justify-between lg:overflow-hidden lg:py-12"
        style={{ perspective: '1400px' }}
      >
        {/* Rail Top Header & HUD */}
        <div className="mx-auto flex w-full max-w-7xl items-end justify-between px-6 sm:px-10 lg:px-16 mb-8 lg:mb-0">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper px-3 py-1 font-mono text-[0.7rem] text-vermillion uppercase tracking-wider">
              <span>03 / HORIZONTAL GALLERY</span>
              <span className="hidden sm:inline text-ink-faint">· Pinned Exhibition</span>
            </div>
            <h2 className="display-lg mt-3 text-3xl sm:text-4xl lg:text-5xl">
              Featured Systems & Architecture
            </h2>
          </div>

          {/* Real-time Mandala Compass HUD (visible on desktop) */}
          <div className="hidden lg:flex items-center gap-4 rounded-2xl border border-paper-edge/80 bg-paper/90 px-4 py-2 shadow-sm backdrop-blur-md">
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
          className="flex flex-col gap-8 px-6 sm:px-10 lg:flex-row lg:flex-nowrap lg:items-center lg:gap-12 lg:px-16"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {projects.map((project, idx) => (
            <article
              key={project.id || project.name}
              data-project-card
              className="group relative flex flex-col justify-between rounded-3xl border border-paper-edge bg-paper p-8 shadow-sm transition-all duration-300 hover:border-vermillion/40 hover:shadow-xl lg:h-[58vh] lg:w-[44vw] lg:min-w-[440px] lg:max-w-[620px] lg:shrink-0 lg:p-10"
              style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
            >
              {/* Card Header */}
              <div>
                <div className="flex items-baseline justify-between border-b border-paper-edge/70 pb-4">
                  <div className="flex items-baseline gap-3">
                    <span className="font-serif text-3xl sm:text-4xl text-paper-edge group-hover:text-vermillion/70 transition-colors">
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
                <h3 className="display-lg mt-6 text-2xl sm:text-3xl text-ink group-hover:text-vermillion transition-colors">
                  {project.name}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft text-pretty lg:text-base">
                  {project.blurb}
                </p>
              </div>

              {/* Card Footer: Tech Chips & Action Link */}
              <div className="mt-8 pt-4 border-t border-paper-edge/60">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-paper-edge/80 bg-paper-deep/60 px-2.5 py-0.5 font-mono text-[0.7rem] text-ink-soft"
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
                    href="#/projects"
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
            className="flex flex-col justify-center rounded-3xl border border-dashed border-vermillion/40 bg-paper/60 p-8 text-center lg:h-[58vh] lg:w-[32vw] lg:min-w-[340px] lg:shrink-0 lg:p-10"
          >
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-paper-deep border border-paper-edge text-vermillion">
              <MandalaCompass size={36} />
            </div>
            <h3 className="display-lg text-2xl text-ink">Comprehensive Index</h3>
            <p className="mt-2 text-xs text-ink-soft leading-relaxed max-w-xs mx-auto">
              Explore the full repository of cloud workflows, database schemas, and microservice architectures.
            </p>
            <div className="mt-6">
              <a href="#/projects" className="btn btn-solid text-xs inline-flex">
                View All {projects.length} Projects →
              </a>
            </div>
          </div>
        </div>

        {/* Rail Bottom Cue */}
        <div className="hidden lg:flex mx-auto w-full max-w-7xl items-center justify-between px-6 sm:px-10 lg:px-16 font-mono text-[0.68rem] text-ink-faint">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-vermillion" />
            Scroll vertically to traverse horizontal gallery
          </span>
          <a
            href="#/projects"
            className="text-ink transition-colors hover:text-vermillion uppercase tracking-wider"
          >
            All Projects Catalogue →
          </a>
        </div>
      </div>
    </section>
  )
}
