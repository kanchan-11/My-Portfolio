import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSiteData } from '../context/SiteDataContext'
import PageLayout from '../components/PageLayout'
import Mandala from '../components/Mandala'
import MandalaWatermark from '../components/MandalaWatermark'
import HorizontalProjectsRail from '../components/HorizontalProjectsRail'

export default function Home() {
  const root = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const telemetryRef = useRef<HTMLElement>(null)
  const stationRef = useRef<HTMLElement>(null)
  const studioRef = useRef<HTMLElement>(null)
  const watermarkRef = useRef<SVGSVGElement>(null)

  const { siteData } = useSiteData()
  const { profile, header, experiences, projects, skillGroups, studio } = siteData

  const nameParts = (profile.name || '').trim().split(/\s+/)
  const firstName =
    nameParts.length > 1
      ? nameParts.slice(0, -1).join(' ')
      : nameParts[0] || header.brandFirst || 'Kanchan'
  const lastName =
    nameParts.length > 1
      ? nameParts[nameParts.length - 1]
      : header.brandLast || ''
  const currentJob = experiences[0]

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Background Sacred Geometry Watermark Counter-Rotation Scrub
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

        // 2. Hero Section Entrance & Vertical Exit Scrub
        gsap.fromTo(
          '[data-hero-fade]',
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: 'ink',
          },
        )

        if (heroRef.current) {
          // Parallax float for hero copy as user scrolls down
          gsap.to('[data-hero-copy]', {
            yPercent: -20,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom 20%',
              scrub: 0.5,
            },
          })

          // 3D Mandala scale & tilt translation on vertical exit
          gsap.to('[data-hero-mandala]', {
            yPercent: 12,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.5,
            },
          })

          // Fade out scroll cue
          gsap.to('[data-scroll-cue]', {
            opacity: 0,
            y: 10,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: '25% top',
              scrub: true,
            },
          })
        }

        // 3. Dark Architectural Telemetry Vertical Batch Reveal
        if (telemetryRef.current) {
          gsap.fromTo(
            '[data-telemetry-card]',
            { y: 35, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.12,
              ease: 'ink',
              scrollTrigger: {
                trigger: telemetryRef.current,
                start: 'top 75%',
                once: true,
              },
            },
          )
        }

        // 4. Current Engineering Station Vertical Reveal
        if (stationRef.current) {
          gsap.fromTo(
            '[data-station-card]',
            { y: 35, opacity: 0, scale: 0.98 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.8,
              ease: 'ink',
              scrollTrigger: {
                trigger: stationRef.current,
                start: 'top 80%',
                once: true,
              },
            },
          )

          // Marker dots spring pop
          gsap.fromTo(
            '[data-station-bullet]',
            { scale: 0, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.4,
              stagger: 0.08,
              ease: 'back.out(2)',
              scrollTrigger: {
                trigger: stationRef.current,
                start: 'top 70%',
                once: true,
              },
            },
          )
        }

        // 5. Skills Grid Vertical Reveal
        gsap.fromTo(
          '[data-skill-group]',
          { y: 25, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'ink',
            scrollTrigger: {
              trigger: '#skills-section',
              start: 'top 80%',
              once: true,
            },
          },
        )

        // 6. Studio Section Inking Line & Photo Scrub
        if (studioRef.current) {
          gsap.fromTo(
            '[data-studio-line]',
            { drawSVG: '0% 0%' },
            {
              drawSVG: '0% 100%',
              ease: 'none',
              scrollTrigger: {
                trigger: studioRef.current,
                start: 'top 80%',
                end: 'bottom 60%',
                scrub: 0.5,
              },
            },
          )

          gsap.fromTo(
            '[data-studio-img]',
            { yPercent: 6, scale: 0.96 },
            {
              yPercent: -6,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: studioRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.8,
              },
            },
          )
        }

        // 7. Contact Banner Vertical Reveal
        gsap.fromTo(
          '[data-contact-banner]',
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'ink',
            scrollTrigger: {
              trigger: '#contact-section',
              start: 'top 85%',
              once: true,
            },
          },
        )

        // Ensure all ScrollTriggers recalculate positions after layout is ready
        ScrollTrigger.refresh()
      })
    },
    { scope: root, dependencies: [profile, header, experiences, projects, skillGroups, studio] },
  )

  return (
    <PageLayout>
      <div ref={root} className="relative">
        {/* Faint Background Geometric Mandala Watermark (Floating Orbit) */}
        <div className="pointer-events-none absolute -top-24 -right-24 z-0 hidden opacity-70 lg:block overflow-hidden">
          <MandalaWatermark ref={watermarkRef} size={680} innerOpacity={0.06} />
        </div>

        {/* =========================================================================
            STAGE 1: HERO EXHIBITION (WARM PARCHMENT CANVAS)
            ========================================================================= */}
        <section
          ref={heroRef}
          className="relative flex min-h-[92vh] items-center px-6 pt-10 pb-20 sm:px-10 lg:px-16"
        >
          <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
            <div data-hero-copy>
              {/* Location & Role Pill Badge */}
              <div
                data-hero-fade
                className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/70 px-4 py-1.5 font-mono text-xs text-ink-soft shadow-xs"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
                {profile.role} · {profile.location.split(',')[0]}
              </div>

              {/* Display Headline with Apple-Tight Tracking */}
              <h1
                data-hero-fade
                className="display-xl mt-6 text-[clamp(2.75rem,8vw,5.75rem)] font-normal tracking-tight leading-[0.98]"
              >
                {firstName} <span className="italic text-vermillion">{lastName}</span>
              </h1>

              {/* Tagline Paragraph */}
              <p
                data-hero-fade
                className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft text-pretty"
              >
                {profile.tagline}
              </p>

              {/* CTAs with active scale micro-interactions */}
              <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-3.5">
                <a href="#/work" className="btn btn-solid">
                  Explore Career & Roles
                </a>
                <a href="#projects-gallery" className="btn btn-outline">
                  View Exhibited Projects ↓
                </a>
                <a
                  href={profile.resume}
                  download
                  className="font-mono text-xs text-ink-soft transition-colors hover:text-vermillion px-3.5 py-2.5"
                >
                  Download Résumé ↓
                </a>
              </div>
            </div>

            {/* Enhanced 3D Interactive Hero Mandala */}
            <div
              data-hero-mandala
              className="mx-auto w-full max-w-[29rem] will-change-transform"
            >
              <Mandala withChains interactive className="w-full drop-shadow-2xl" />
            </div>
          </div>

          {/* Scroll Cue indicator */}
          <div
            data-scroll-cue
            className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-2 text-ink-faint"
          >
            <span className="font-mono text-[0.65rem] uppercase tracking-widest">
              Scroll To Explore
            </span>
            <span className="h-8 w-px bg-gradient-to-b from-ink-faint via-vermillion to-transparent" />
          </div>
        </section>

        {/* =========================================================================
            STAGE 2: ARCHITECTURAL TELEMETRY (NEAR-BLACK DARK TILE CANVAS PER DESIGN.MD)
            ========================================================================= */}
        <section
          ref={telemetryRef}
          className="relative border-y border-ink/40 bg-[#16130f] text-[#f6f1e7] px-6 py-20 sm:px-10 lg:px-16"
        >
          {/* Subtle geometric grid backdrop */}
          <div className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(#d93a20_1px,transparent_1px)] [background-size:24px_24px]" />

          <div className="relative z-10 mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-6 mb-12 border-b border-white/10 pb-6">
              <div>
                <p className="font-mono text-[0.7rem] uppercase tracking-widest text-vermillion">
                  01 / ARCHITECTURAL FOUNDATIONS
                </p>
                <h2 className="display-lg mt-2 text-3xl sm:text-4xl text-white">
                  Engineering Systems & Microservice Principles
                </h2>
              </div>
              <p className="font-mono text-xs text-white/50 max-w-xs text-right hidden sm:block">
                Precision backend infrastructure built for high reliability and scale.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              <div
                data-telemetry-card
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-all duration-300 hover:border-vermillion/50 hover:bg-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-vermillion">01 / ARCHITECTURE</span>
                  <span className="h-2 w-2 rounded-full bg-vermillion/60 group-hover:bg-vermillion" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-white">Cloud-Native Services</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  Azure Logic Apps, Function Apps, and distributed event pipelines moving enterprise data reliably.
                </p>
                <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[0.68rem] text-white/50">
                  Azure · Bicep · Microservices
                </div>
              </div>

              <div
                data-telemetry-card
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-all duration-300 hover:border-vermillion/50 hover:bg-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-vermillion">02 / BACKEND</span>
                  <span className="h-2 w-2 rounded-full bg-vermillion/60 group-hover:bg-vermillion" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-white">Java & Spring Boot</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  Resilient REST APIs, JPA entity models, Spring Security, and .NET Core implementations.
                </p>
                <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[0.68rem] text-white/50">
                  Java 17 · Spring Boot · Hibernate
                </div>
              </div>

              <div
                data-telemetry-card
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-all duration-300 hover:border-vermillion/50 hover:bg-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-vermillion">03 / AUTOMATION</span>
                  <span className="h-2 w-2 rounded-full bg-vermillion/60 group-hover:bg-vermillion" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-white">CI/CD & DevOps</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  Automated Azure DevOps YAML test & deployment pipelines and Infrastructure-as-Code.
                </p>
                <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[0.68rem] text-white/50">
                  Azure DevOps · YAML · Git
                </div>
              </div>

              <div
                data-telemetry-card
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-all duration-300 hover:border-vermillion/50 hover:bg-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-vermillion">04 / CREATIVE</span>
                  <span className="h-2 w-2 rounded-full bg-vermillion/60 group-hover:bg-vermillion" />
                </div>
                <h3 className="mt-3 text-lg font-semibold text-white">Mandala Inking</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  Ten thousand patient geometric ink strokes that mirror the precision of distributed systems.
                </p>
                <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[0.68rem] text-white/50">
                  Pen & Paper · Geometry · Flow
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            STAGE 3: CURRENT STATION / WORK SPOTLIGHT (WARM PARCHMENT CANVAS)
            ========================================================================= */}
        {currentJob && (
          <section ref={stationRef} className="px-6 py-24 sm:px-10 lg:px-16">
            <div className="mx-auto max-w-6xl">
              <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
                <div>
                  <p className="font-mono text-xs tracking-wider text-vermillion uppercase">
                    02 / Active Post
                  </p>
                  <h2 className="display-lg mt-2 text-3xl sm:text-4xl">Where the code runs today</h2>
                </div>
                <a
                  href="#/work"
                  className="font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:text-vermillion inline-flex items-center gap-1.5"
                >
                  <span>View Full Timeline ({experiences.length} roles)</span>
                  <span>→</span>
                </a>
              </div>

              <div
                data-station-card
                className="rounded-3xl border border-paper-edge bg-paper-deep/30 p-8 sm:p-12 shadow-sm transition-all duration-300 hover:border-vermillion/30 hover:shadow-md"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-paper-edge/70 pb-6">
                  <div>
                    <h3 className="display-lg text-2xl sm:text-4xl text-ink">{currentJob.company}</h3>
                    <p className="mt-1.5 text-base font-medium text-vermillion">
                      {currentJob.role} · {currentJob.place}
                    </p>
                  </div>
                  <span className="rounded-full border border-paper-edge bg-paper px-4 py-1.5 font-mono text-xs text-ink-soft">
                    {currentJob.period}
                  </span>
                </div>

                <ul className="mt-8 space-y-4 text-base leading-relaxed text-ink-soft">
                  {currentJob.points.slice(0, 3).map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3.5">
                      <span
                        data-station-bullet
                        className="mt-2 h-2 w-2 shrink-0 rounded-full bg-vermillion"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-10 border-t border-paper-edge/60 pt-6 flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-xs text-ink-faint">
                    Technologies: Java, Spring Boot, Azure Logic Apps, CI/CD YAML, Bicep
                  </span>
                  <a href="#/work" className="btn btn-outline py-2 px-5 text-xs">
                    Inspect Career Timeline →
                  </a>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* =========================================================================
            STAGE 4: PINNED HORIZONTAL PROJECTS RAIL (VERTICAL -> HORIZONTAL SCRUB)
            ========================================================================= */}
        <HorizontalProjectsRail projects={projects} />

        {/* =========================================================================
            STAGE 5: TOOLKIT & ENGINEERING COMPETENCIES (PARCHMENT CANVAS)
            ========================================================================= */}
        <section id="skills-section" className="px-6 py-24 sm:px-10 lg:px-16 border-t border-paper-edge">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
              <div>
                <p className="font-mono text-xs tracking-wider text-vermillion uppercase">
                  04 / TOOLKIT & ARCHITECTURE
                </p>
                <h2 className="display-lg mt-2 text-3xl sm:text-4xl">What I reach for</h2>
              </div>
              <a
                href="#/skills"
                className="font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:text-vermillion"
              >
                View Full Skills, Certs & Education →
              </a>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {skillGroups.map((group) => (
                <div
                  key={group.id || group.title}
                  data-skill-group
                  className="rounded-2xl border border-paper-edge bg-paper p-6 shadow-xs transition-all hover:border-vermillion/40 hover:shadow-md"
                >
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion border-b border-paper-edge pb-3">
                    {group.title}
                  </h3>
                  <ul className="mt-4 space-y-2">
                    {group.items.slice(0, 5).map((item) => (
                      <li key={item} className="text-sm text-ink-soft flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-ink-faint/60" />
                        {item}
                      </li>
                    ))}
                    {group.items.length > 5 && (
                      <li className="font-mono text-xs text-ink-faint pt-1">
                        + {group.items.length - 5} additional competencies
                      </li>
                    )}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* =========================================================================
            STAGE 6: STUDIO & ARTISTRY PHILOSOPHY (GALLERY CANVAS PER DESIGN.MD)
            ========================================================================= */}
        <section
          ref={studioRef}
          className="relative bg-paper-deep/60 px-6 py-28 sm:px-10 lg:px-16 border-t border-paper-edge overflow-hidden"
        >
          {/* Scrubbed inking line SVG that draws itself on scroll */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 4"
            className="absolute top-0 left-0 w-full h-1 overflow-visible pointer-events-none"
          >
            <line
              data-studio-line
              x1="0"
              y1="2"
              x2="1200"
              y2="2"
              className="stroke-vermillion"
              strokeWidth="2"
            />
          </svg>

          <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[0.85fr_1.15fr]">
            <div data-studio-img className="relative will-change-transform">
              <div className="overflow-hidden rounded-2xl border border-paper-edge shadow-2xl">
                <img
                  src={studio.photoUrl || '/mandala-art2.png'}
                  alt={studio.photoAlt || 'Mandala artwork sketchbook'}
                  className="aspect-[3/4] w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <p className="eyebrow mt-3 text-xs text-center sm:text-left">
                {studio.photoCaption || 'Physical sketchbook · Japanese archival ink on warm paper'}
              </p>
            </div>

            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper px-3 py-1 font-mono text-[0.7rem] text-vermillion uppercase tracking-wider">
                05 / CREATIVE PHILOSOPHY
              </div>

              <h2 className="display-lg mt-4 text-3xl sm:text-5xl leading-tight">
                The other thing I do with a fine tip
              </h2>

              <p className="mt-6 text-base leading-relaxed text-ink-soft sm:text-lg">
                {studio.paragraphs[0] ||
                  'A mandala is thousands of small marks that have to agree with each other. No single stroke is interesting. Skip one and the ring is wrong four hours later, and you cannot undo ink.'}
              </p>

              <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
                {studio.paragraphs[1] ||
                  'That is roughly the job description for backend work. Nobody opens an app to admire a service layer. They notice the one place the data went missing. So I build the same way I draw.'}
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <a href="#/studio" className="btn btn-solid text-xs">
                  Read Studio & Philosophy Essay →
                </a>
                <a href="#/draw" className="btn btn-outline text-xs">
                  Open Draw Studio Canvas ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            STAGE 7: INITIATE CONVERSATION CTA (APPLE-STYLE ACTION STAGE)
            ========================================================================= */}
        <section id="contact-section" className="px-6 py-24 sm:px-10 lg:px-16 border-t border-paper-edge">
          <div
            data-contact-banner
            className="mx-auto max-w-6xl rounded-3xl border border-paper-edge bg-paper p-10 sm:p-16 text-center shadow-xs"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-vermillion">
              06 / INITIATE CONVERSATION
            </p>
            <h2 className="display-lg mt-4 text-3xl sm:text-5xl max-w-2xl mx-auto leading-tight">
              Open to backend and full-stack engineering roles.{' '}
              <span className="italic text-vermillion">Say hello.</span>
            </h2>

            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <a href={`mailto:${profile.email}`} className="btn btn-solid text-sm">
                {profile.email}
              </a>
              <a href="#/contact" className="btn btn-outline text-sm">
                Contact Details & Socials →
              </a>
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  )
}
