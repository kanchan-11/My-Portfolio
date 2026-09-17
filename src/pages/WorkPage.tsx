import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import PageLayout from '../components/PageLayout'
import Work from '../sections/Work'
import MandalaWatermark from '../components/MandalaWatermark'

export default function WorkPage() {
  const root = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLDivElement>(null)
  const ctaRef = useRef<HTMLDivElement>(null)
  const watermarkRef = useRef<SVGSVGElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Floating Mandala watermark counter-rotation
        if (watermarkRef.current) {
          gsap.to(watermarkRef.current, {
            rotation: -180,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1.2,
            },
          })
        }

        // 2. Header entrance timeline
        const headerTl = gsap.timeline({ defaults: { ease: 'ink' } })

        headerTl
          .fromTo(
            '[data-work-badge]',
            { opacity: 0, scale: 0.88, y: 10 },
            { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'back.out(1.8)', clearProps: 'transform,opacity' },
          )
          .fromTo(
            '[data-work-title]',
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.7, ease: 'ink', clearProps: 'transform,opacity' },
            '-=0.3',
          )
          .fromTo(
            '[data-work-desc]',
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.65, ease: 'ink', clearProps: 'transform,opacity' },
            '-=0.35',
          )

        // 3. Inking divider line
        gsap.fromTo(
          '[data-work-line]',
          { drawSVG: '0% 0%' },
          {
            drawSVG: '0% 100%',
            ease: 'none',
            scrollTrigger: {
              trigger: headerRef.current,
              start: 'top 80%',
              end: 'bottom 40%',
              scrub: 0.6,
            },
          },
        )

        // 4. Bottom CTA card scroll-in entrance
        if (ctaRef.current) {
          gsap.fromTo(
            '[data-work-cta]',
            { opacity: 0, y: 32, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.7,
              ease: 'ink',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: ctaRef.current,
                start: 'top 85%',
                once: true,
              },
            },
          )
        }
      })
    },
    { scope: root },
  )

  return (
    <PageLayout>
      <div ref={root} className="relative w-full max-w-full overflow-x-clip">
        {/* Floating background Mandala Watermark */}
        <div className="pointer-events-none absolute -top-28 -right-28 z-0 hidden opacity-35 lg:block overflow-hidden select-none">
          <MandalaWatermark ref={watermarkRef} size={540} innerOpacity={0.04} />
        </div>

        {/* Work Page Header */}
        <div ref={headerRef} className="relative z-10 mx-auto max-w-6xl px-6 pt-12 sm:px-10 lg:px-16">
          <div className="pb-8">
            <div
              data-work-badge
              className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3 py-0.5 font-mono text-xs text-ink-soft shadow-xs"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
              Career History · 2+ Years Shipping Code
            </div>
            <h1
              data-work-title
              className="display-xl mt-4 text-[clamp(2.5rem,6vw,4.5rem)] font-normal tracking-tight leading-[0.98]"
            >
              Work Experience
            </h1>
            <p
              data-work-desc
              className="mt-3 max-w-2xl text-base text-ink-soft leading-relaxed text-pretty"
            >
              From Spring Boot microservices to Azure Logic Apps and enterprise CI/CD YAML pipelines.
            </p>

            {/* Inking Divider Stroke */}
            <svg
              viewBox="0 0 1000 2"
              className="mt-8 h-0.5 w-full overflow-visible"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <line
                data-work-line
                x1="0"
                y1="1"
                x2="1000"
                y2="1"
                stroke="#d93a20"
                strokeWidth="1.5"
                strokeOpacity="0.5"
              />
            </svg>
          </div>
        </div>

        {/* Timeline & Experience Section */}
        <Work />

        {/* Bottom CTA Showcase Section */}
        <div
          ref={ctaRef}
          className="border-t border-paper-edge bg-paper-deep/20 px-6 py-16 sm:px-10 lg:px-16 text-center"
        >
          <div data-work-cta className="mx-auto max-w-3xl">
            <h3 className="display-lg text-2xl sm:text-3xl">Want to see what was built?</h3>
            <p className="mt-2 text-sm text-ink-soft">
              Check out the selected projects and architecture case studies.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-4 sm:gap-5">
              <a href="/projects" className="btn btn-solid text-xs">
                View Projects Portfolio →
              </a>
              <a href="/contact" className="btn btn-outline text-xs">
                Get in Touch
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
