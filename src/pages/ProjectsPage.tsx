import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSiteData } from '../context/SiteDataContext'
import PageLayout from '../components/PageLayout'
import MandalaWatermark from '../components/MandalaWatermark'

export default function ProjectsPage() {
  const root = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const watermarkRef = useRef<SVGSVGElement>(null)

  const { siteData } = useSiteData()
  const { projects } = siteData

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // -----------------------------------------------------------------
        // 1. FLOATING MANDALA WATERMARK: Slow scroll-linked counter-rotation
        // -----------------------------------------------------------------
        if (watermarkRef.current) {
          gsap.to(watermarkRef.current, {
            rotation: -180,
            ease: 'none',
            scrollTrigger: {
              start: 0,
              end: 'max',
              scrub: 1.2,
            },
          })
        }

        // -----------------------------------------------------------------
        // 2. INKING HORIZONTAL DIVIDER LINE: Draws itself across on scroll
        // -----------------------------------------------------------------
        gsap.fromTo(
          '[data-projects-line]',
          { drawSVG: '0% 0%' },
          {
            drawSVG: '0% 100%',
            ease: 'none',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top top',
              end: 'bottom top+=120',
              scrub: 0.5,
            },
          },
        )

        // -----------------------------------------------------------------
        // 3. STAGGERED HEADER ENTRANCE: Badge spring, Display title, Subtitle
        // -----------------------------------------------------------------
        const headerTl = gsap.timeline({ defaults: { ease: 'ink' } })

        headerTl
          .fromTo(
            '[data-projects-badge]',
            { opacity: 0, scale: 0.85 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.55,
              ease: 'back.out(1.7)',
              clearProps: 'transform,opacity',
            },
          )
          .fromTo(
            '[data-projects-title]',
            { opacity: 0, y: 25 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: 'ink',
              clearProps: 'transform,opacity',
            },
            '-=0.3',
          )
          .fromTo(
            '[data-projects-subtitle]',
            { opacity: 0, y: 16 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              ease: 'ink',
              clearProps: 'transform,opacity',
            },
            '-=0.35',
          )

        // -----------------------------------------------------------------
        // 4. PROJECT CARDS GRID REVEAL: Staggered entrance on scrollTrigger
        // -----------------------------------------------------------------
        gsap.fromTo(
          '[data-project-card]',
          { y: 35, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: gridRef.current || '[data-project-card]',
              start: 'top 85%',
              once: true,
            },
          },
        )

        // -----------------------------------------------------------------
        // 5. PARALLAX EXHIBIT NUMBERS: Subtle scroll parallax (yPercent: -20)
        // -----------------------------------------------------------------
        gsap.utils.toArray<HTMLElement>('[data-project-num]').forEach((num) => {
          const card = num.closest('[data-project-card]') || num
          gsap.fromTo(
            num,
            { yPercent: 0 },
            {
              yPercent: -20,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            },
          )
        })

        // -----------------------------------------------------------------
        // 6. EXPLORE NEXT SECTION REVEAL
        // -----------------------------------------------------------------
        gsap.fromTo(
          '[data-projects-footer]',
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '[data-projects-footer]',
              start: 'top 85%',
              once: true,
            },
          },
        )

        // -----------------------------------------------------------------
        // 7. MAGNETIC INTERACTIVE LINKS & BUTTONS: Desktop fine pointer
        // -----------------------------------------------------------------
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          const magneticElements = gsap.utils.toArray<HTMLElement>('[data-magnetic]')
          const cleanups: (() => void)[] = []

          magneticElements.forEach((btn) => {
            const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power2.out' })
            const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power2.out' })

            const handleMove = (e: MouseEvent) => {
              const rect = btn.getBoundingClientRect()
              const rawX = (e.clientX - (rect.left + rect.width / 2)) * 0.08
              const rawY = (e.clientY - (rect.top + rect.height / 2)) * 0.08
              xTo(gsap.utils.clamp(-5, 5, rawX))
              yTo(gsap.utils.clamp(-5, 5, rawY))
            }

            const handleLeave = () => {
              xTo(0)
              yTo(0)
            }

            btn.addEventListener('mousemove', handleMove)
            btn.addEventListener('mouseleave', handleLeave)

            cleanups.push(() => {
              btn.removeEventListener('mousemove', handleMove)
              btn.removeEventListener('mouseleave', handleLeave)
            })
          })

          return () => {
            cleanups.forEach((c) => c())
          }
        }
      })
    },
    { scope: root, dependencies: [projects] },
  )

  return (
    <PageLayout>
      <div ref={root} className="relative overflow-hidden">
        {/* Floating Background Geometric Mandala Watermark (hidden on mobile, visible on lg screens) */}
        <div className="pointer-events-none absolute -top-32 -right-32 z-0 hidden opacity-40 lg:block overflow-hidden select-none">
          <MandalaWatermark ref={watermarkRef} size={580} innerOpacity={0.06} />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-6 pt-12 pb-24 sm:px-10 lg:px-16">
          {/* Header section with inking horizontal divider */}
          <div ref={headerRef} className="relative pb-8 mb-16 overflow-visible">
            <div
              data-projects-badge
              className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3 py-0.5 font-mono text-xs text-ink-soft shadow-xs"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
              Portfolio · {projects.length} Featured Architectures
            </div>

            <h1
              data-projects-title
              className="display-xl mt-4 text-[clamp(2.5rem,6vw,4.5rem)] font-normal tracking-tight leading-[1.05]"
            >
              Selected Projects
            </h1>

            <p
              data-projects-subtitle
              className="mt-3 max-w-2xl text-base text-ink-soft leading-relaxed"
            >
              Distributed systems, machine learning APIs, e-commerce lifecycles, and real-time WebSocket applications.
            </p>

            {/* Inking horizontal divider line SVG with base guideline */}
            <div className="relative mt-8">
              <div className="h-px w-full bg-paper-edge/60" />
              <svg
                aria-hidden="true"
                viewBox="0 0 1200 4"
                preserveAspectRatio="none"
                className="absolute -top-[1px] left-0 w-full h-[3px] overflow-visible pointer-events-none"
              >
                <line
                  data-projects-line
                  x1="0"
                  y1="2"
                  x2="1200"
                  y2="2"
                  className="stroke-vermillion"
                  strokeWidth="2"
                />
              </svg>
            </div>
          </div>

          {/* Project cards grid */}
          <div ref={gridRef} className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, idx) => (
              <article
                key={project.id || project.name}
                data-project-card
                className="group flex flex-col justify-between rounded-2xl border border-paper-edge bg-paper-deep/30 p-8 transition-[border-color,background-color,box-shadow] duration-200 hover:border-vermillion/50 hover:bg-paper hover:shadow-lg"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4 mb-6">
                    <span
                      data-project-num
                      className="display-lg text-4xl text-paper-edge inline-block will-change-transform select-none"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="rounded-full border border-paper-edge/80 bg-paper px-2.5 py-0.5 font-mono text-xs text-ink-soft">
                      {project.year}
                    </span>
                  </div>

                  <h2 className="display-lg text-2xl text-ink group-hover:text-vermillion transition-colors duration-150">
                    {project.name}
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-ink-soft text-pretty">
                    {project.blurb}
                  </p>
                </div>

                <div className="mt-8 border-t border-paper-edge/60 pt-5">
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-paper px-2 py-0.5 font-mono text-[0.68rem] text-ink-soft border border-paper-edge/60"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-magnetic
                        className="inline-flex items-center gap-1 text-ink hover:text-vermillion transition-colors py-1 px-1 -mx-1"
                      >
                        <span>GitHub</span>
                        <span>↗</span>
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        data-magnetic
                        className="inline-flex items-center gap-1 text-vermillion hover:underline transition-colors py-1 px-1 -mx-1"
                      >
                        <span>Live Demo</span>
                        <span>↗</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Explore Next section */}
          <div data-projects-footer className="mt-20 border-t border-paper-edge pt-12 text-center">
            <p className="font-mono text-xs uppercase tracking-wider text-ink-soft">
              Explore Next
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-4 sm:gap-5">
              <a href="/skills" data-magnetic className="btn btn-solid text-xs">
                View Skills & Certifications →
              </a>
              <a href="/studio" data-magnetic className="btn btn-outline text-xs">
                Visit Studio & Art →
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
