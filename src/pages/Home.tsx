import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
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
      const splits: SplitText[] = []

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // -----------------------------------------------------------------
        // 1. HERO ENTRANCE: SplitText Line & Word Masked Reveal
        // -----------------------------------------------------------------
        const heroTitleSplit = SplitText.create('[data-hero-title]', {
          type: 'lines,words',
          mask: 'lines',
          linesClass: 'split-line',
          aria: 'auto',
          autoSplit: true,
          onSplit: (self) => {
            return gsap
              .timeline()
              .from(self.words, {
                yPercent: 120,
                duration: 1.0,
                stagger: 0.08,
                ease: 'ink',
              })
              .from(
                '[data-hero-badge]',
                {
                  scale: 0.8,
                  opacity: 0,
                  y: 12,
                  duration: 0.6,
                  ease: 'back.out(1.7)',
                },
                0.2,
              )
              .from(
                '[data-hero-fade]',
                {
                  opacity: 0,
                  y: 20,
                  duration: 0.7,
                  stagger: 0.08,
                  ease: 'ink',
                },
                0.4,
              )
          },
        })
        splits.push(heroTitleSplit)

        // Hero Exit Parallax Scrub
        if (heroRef.current) {
          gsap.to('[data-hero-copy]', {
            yPercent: -22,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom 20%',
              scrub: 0.5,
            },
          })

          gsap.to('[data-hero-mandala]', {
            yPercent: 14,
            scale: 1.1,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.5,
            },
          })

          gsap.to('[data-scroll-cue]', {
            opacity: 0,
            y: 12,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: '25% top',
              scrub: true,
            },
          })
        }

        // Continuous Sacred Geometry Watermark Scrub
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
        // 2. ARCHITECTURAL TELEMETRY: Staggered Cards & Live Animated Counters
        // -----------------------------------------------------------------
        if (telemetryRef.current) {
          gsap.fromTo(
            '[data-telemetry-card]',
            { y: 45, opacity: 0, scale: 0.95 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.75,
              stagger: 0.12,
              ease: 'ink',
              scrollTrigger: {
                trigger: telemetryRef.current,
                start: 'top 75%',
                once: true,
              },
            },
          )

          // Numeric Counter Tween
          gsap.utils.toArray<HTMLElement>('[data-counter]').forEach((counter) => {
            const target = parseFloat(counter.dataset.target || '0')
            const decimals = parseInt(counter.dataset.decimals || '0')
            const suffix = counter.dataset.suffix || ''
            const obj = { val: 0 }

            gsap.to(obj, {
              val: target,
              duration: 1.8,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: counter,
                start: 'top 85%',
                once: true,
              },
              onUpdate: () => {
                counter.textContent = `${obj.val.toFixed(decimals)}${suffix}`
              },
            })
          })
        }

        // -----------------------------------------------------------------
        // 3. CURRENT STATION: Living Inking Spine & Experience Reveal
        // -----------------------------------------------------------------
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

          // Vertical inking spine draws itself down as you read
          gsap.fromTo(
            '[data-station-spine]',
            { drawSVG: '0% 0%' },
            {
              drawSVG: '0% 100%',
              ease: 'none',
              scrollTrigger: {
                trigger: '[data-station-spine-track]',
                start: 'top 75%',
                end: 'bottom 75%',
                scrub: 0.5,
              },
            },
          )

          // Markers spring pop
          gsap.fromTo(
            '[data-station-bullet]',
            { scale: 0, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.45,
              stagger: 0.1,
              ease: 'back.out(2)',
              scrollTrigger: {
                trigger: stationRef.current,
                start: 'top 70%',
                once: true,
              },
            },
          )
        }

        // -----------------------------------------------------------------
        // 4. SKILLS SECTION: Split Title & Group Cascades
        // -----------------------------------------------------------------
        gsap.utils.toArray<HTMLElement>('[data-skill-group]').forEach((group) => {
          const h3 = group.querySelector('h3')
          const lis = group.querySelectorAll('li')

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: group,
              start: 'top 85%',
              once: true,
            },
          })

          if (h3) {
            tl.fromTo(
              h3,
              { opacity: 0, x: -14 },
              { opacity: 1, x: 0, duration: 0.45, ease: 'ink' },
            )
          }

          if (lis.length) {
            tl.fromTo(
              lis,
              { opacity: 0, x: -10 },
              { opacity: 1, x: 0, duration: 0.4, stagger: 0.04, ease: 'ink' },
              '-=0.2',
            )
          }
        })

        // -----------------------------------------------------------------
        // 5. STUDIO & PHILOSOPHY: SVG Inking Line & Photo Tilt
        // -----------------------------------------------------------------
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

          // Studio photo parallax & scale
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

          // Studio Mandala SVG petals progressively ink themselves
          gsap.fromTo(
            '[data-studio-petal]',
            { drawSVG: '0% 0%', opacity: 0 },
            {
              drawSVG: '0% 100%',
              opacity: 1,
              stagger: 0.05,
              ease: 'none',
              scrollTrigger: {
                trigger: studioRef.current,
                start: 'top 75%',
                end: 'bottom 50%',
                scrub: 0.8,
              },
            },
          )
        }

        // -----------------------------------------------------------------
        // 6. CONTACT CTA: Ripple Orbit & Entrance
        // -----------------------------------------------------------------
        gsap.fromTo(
          '[data-contact-banner]',
          { y: 35, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.8,
            ease: 'ink',
            scrollTrigger: {
              trigger: '#contact-section',
              start: 'top 85%',
              once: true,
            },
          },
        )

        // Continuous subtle orbit for background contact rings
        gsap.to('[data-contact-ripple]', {
          rotation: 360,
          ease: 'none',
          duration: 35,
          repeat: -1,
        })

        // -----------------------------------------------------------------
        // 7. MAGNETIC BUTTONS (Desktop fine pointer only)
        // -----------------------------------------------------------------
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          gsap.utils.toArray<HTMLElement>('[data-magnetic]').forEach((btn) => {
            const xTo = gsap.quickTo(btn, 'x', { duration: 0.35, ease: 'power2.out' })
            const yTo = gsap.quickTo(btn, 'y', { duration: 0.35, ease: 'power2.out' })

            const handleMove = (e: MouseEvent) => {
              const rect = btn.getBoundingClientRect()
              const x = (e.clientX - (rect.left + rect.width / 2)) * 0.28
              const y = (e.clientY - (rect.top + rect.height / 2)) * 0.28
              xTo(x)
              yTo(y)
            }

            const handleLeave = () => {
              xTo(0)
              yTo(0)
            }

            btn.addEventListener('mousemove', handleMove)
            btn.addEventListener('mouseleave', handleLeave)
          })

          // 3D tactile tilt on the studio sketchbook photo
          const photoCard = document.querySelector<HTMLElement>('[data-studio-tilt]')
          if (photoCard) {
            const rx = gsap.quickTo(photoCard, 'rotationX', { duration: 0.5, ease: 'power2.out' })
            const ry = gsap.quickTo(photoCard, 'rotationY', { duration: 0.5, ease: 'power2.out' })

            const onPhotoMove = (e: MouseEvent) => {
              const rect = photoCard.getBoundingClientRect()
              const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
              const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
              ry(nx * 8)
              rx(-ny * 8)
            }

            const onPhotoLeave = () => {
              rx(0)
              ry(0)
            }

            photoCard.addEventListener('mousemove', onPhotoMove)
            photoCard.addEventListener('mouseleave', onPhotoLeave)
          }
        }

        ScrollTrigger.refresh()
      })

      return () => {
        splits.forEach((s) => s.revert())
      }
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
                data-hero-badge
                className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/70 px-4 py-1.5 font-mono text-xs text-ink-soft shadow-xs"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
                {profile.role} · {profile.location.split(',')[0]}
              </div>

              {/* Display Headline with Masked SplitText Lines */}
              <h1
                data-hero-title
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

              {/* CTAs with active scale & magnetic cursor pull */}
              <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-3.5">
                <a href="#/work" data-magnetic className="btn btn-solid">
                  Explore Career & Roles
                </a>
                <a href="#projects-gallery" data-magnetic className="btn btn-outline">
                  View Exhibited Projects ↓
                </a>
                <a
                  href={profile.resume}
                  download
                  data-magnetic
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
            <span className="h-8 w-px bg-gradient-to-b from-ink-faint via-vermillion to-transparent animate-pulse" />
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
                  Engineering Systems & Telemetry
                </h2>
              </div>
              <p className="font-mono text-xs text-white/50 max-w-xs text-right hidden sm:block">
                Precision backend infrastructure engineered for high reliability, zero loss, and meditative scale.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {/* Card 1: Architecture SLA */}
              <div
                data-telemetry-card
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-[border-color,background-color] duration-200 hover:border-vermillion/50 hover:bg-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-vermillion">01 / RELIABILITY</span>
                  <span className="h-2 w-2 rounded-full bg-vermillion/60 group-hover:bg-vermillion animate-pulse" />
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span
                    data-counter
                    data-target="99.9"
                    data-decimals="1"
                    data-suffix="%"
                    className="font-mono text-3xl sm:text-4xl font-semibold text-white"
                  >
                    0%
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-white">Cloud-Native Services</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  Azure Logic Apps, Function Apps, and layered microservices orchestrating critical data pipelines.
                </p>
                <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[0.68rem] text-white/50">
                  Azure · Bicep · Microservices
                </div>
              </div>

              {/* Card 2: Microservices Backend */}
              <div
                data-telemetry-card
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-[border-color,background-color] duration-200 hover:border-vermillion/50 hover:bg-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-vermillion">02 / BACKEND</span>
                  <span className="h-2 w-2 rounded-full bg-vermillion/60 group-hover:bg-vermillion animate-pulse" />
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span
                    data-counter
                    data-target="15"
                    data-decimals="0"
                    data-suffix="+"
                    className="font-mono text-3xl sm:text-4xl font-semibold text-white"
                  >
                    0
                  </span>
                  <span className="font-mono text-xs text-white/60">Services</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-white">Java & Spring Boot</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  Resilient REST APIs, JPA persistence, Spring Security, and .NET Core implementations.
                </p>
                <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[0.68rem] text-white/50">
                  Java 17 · Spring Boot · Hibernate
                </div>
              </div>

              {/* Card 3: DevOps Automation */}
              <div
                data-telemetry-card
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-[border-color,background-color] duration-200 hover:border-vermillion/50 hover:bg-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-vermillion">03 / AUTOMATION</span>
                  <span className="h-2 w-2 rounded-full bg-vermillion/60 group-hover:bg-vermillion animate-pulse" />
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span
                    data-counter
                    data-target="100"
                    data-decimals="0"
                    data-suffix="%"
                    className="font-mono text-3xl sm:text-4xl font-semibold text-white"
                  >
                    0%
                  </span>
                  <span className="font-mono text-xs text-white/60">Automated</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-white">CI/CD & DevOps</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  Azure DevOps YAML build & test pipelines, Infrastructure-as-Code with zero manual release steps.
                </p>
                <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[0.68rem] text-white/50">
                  Azure DevOps · YAML · IaC
                </div>
              </div>

              {/* Card 4: Ink Marks */}
              <div
                data-telemetry-card
                className="group rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md transition-[border-color,background-color] duration-200 hover:border-vermillion/50 hover:bg-white/10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-vermillion">04 / CRAFT</span>
                  <span className="h-2 w-2 rounded-full bg-vermillion/60 group-hover:bg-vermillion animate-pulse" />
                </div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span
                    data-counter
                    data-target="10"
                    data-decimals="0"
                    data-suffix="k+"
                    className="font-mono text-3xl sm:text-4xl font-semibold text-white"
                  >
                    0
                  </span>
                  <span className="font-mono text-xs text-white/60">Marks</span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-white">Mandala Inking</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/70">
                  Concentric ink marks that mirror the fault-tolerant geometry of distributed systems.
                </p>
                <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[0.68rem] text-white/50">
                  Pen & Paper · Precision Geometry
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
                  data-magnetic
                  className="font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:text-vermillion inline-flex items-center gap-1.5"
                >
                  <span>View Full Timeline ({experiences.length} roles)</span>
                  <span>→</span>
                </a>
              </div>

              <div
                data-station-card
                className="rounded-3xl border border-paper-edge bg-paper-deep/30 p-8 sm:p-12 shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-vermillion/30 hover:shadow-md"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-paper-edge/70 pb-6">
                  <div>
                    <h3 className="display-lg text-2xl sm:text-4xl text-ink">{currentJob.company}</h3>
                    <p className="mt-1.5 text-base font-medium text-vermillion">
                      {currentJob.role} · {currentJob.place}
                    </p>
                  </div>
                  <span className="rounded-full border border-paper-edge bg-paper px-4 py-1.5 font-mono text-xs text-ink-soft shadow-xs">
                    {currentJob.period}
                  </span>
                </div>

                {/* Living Inking Spine Track */}
                <div data-station-spine-track className="relative mt-8 pl-6 sm:pl-8">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 2 200"
                    preserveAspectRatio="none"
                    className="absolute top-2 bottom-2 left-0 h-full w-0.5"
                  >
                    <line
                      data-station-spine
                      x1="1"
                      y1="0"
                      x2="1"
                      y2="200"
                      className="stroke-vermillion"
                      strokeWidth="2"
                    />
                  </svg>

                  <ul className="space-y-4 text-base leading-relaxed text-ink-soft">
                    {currentJob.points.slice(0, 3).map((point, idx) => (
                      <li key={idx} className="flex items-start gap-3.5">
                        <span
                          data-station-bullet
                          className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-vermillion ring-4 ring-paper"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-10 border-t border-paper-edge/60 pt-6 flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-xs text-ink-faint">
                    Technologies: Java, Spring Boot, Azure Logic Apps, CI/CD YAML, Bicep
                  </span>
                  <a href="#/work" data-magnetic className="btn btn-outline py-2 px-5 text-xs">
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
                data-magnetic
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
                  className="group rounded-2xl border border-paper-edge bg-paper p-6 shadow-xs transition-[border-color,box-shadow] duration-200 hover:border-vermillion/40 hover:shadow-md"
                >
                  <div className="flex items-center justify-between border-b border-paper-edge pb-3">
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion">
                      {group.title}
                    </h3>
                    <span className="h-1.5 w-1.5 rounded-full bg-paper-edge group-hover:bg-vermillion transition-colors" />
                  </div>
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
            {/* Sketchbook Artwork with 3D tactile tilt on desktop */}
            <div data-studio-img className="relative will-change-transform">
              <div
                data-studio-tilt
                style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
                className="overflow-hidden rounded-2xl border border-paper-edge shadow-2xl bg-paper cursor-crosshair"
              >
                <img
                  src={studio.photoUrl || '/mandala-art2.png'}
                  alt={studio.photoAlt || 'Mandala artwork sketchbook'}
                  className="aspect-[3/4] w-full object-cover transition-transform duration-500"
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

              {/* Animated Mini-Mandala Petals Drawing */}
              <div className="my-6 flex items-center gap-4">
                <svg
                  viewBox="-60 -60 120 120"
                  className="h-12 w-12 overflow-visible select-none shrink-0"
                  aria-hidden="true"
                >
                  <circle r="50" className="fill-none stroke-paper-edge" strokeWidth="1" />
                  {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
                    <path
                      key={ang}
                      data-studio-petal
                      d="M0 -45 C6 -32 6 -20 0 -15 C-6 -20 -6 -32 0 -45 Z"
                      className="fill-none stroke-vermillion"
                      strokeWidth="1.2"
                      transform={`rotate(${ang})`}
                    />
                  ))}
                  <circle r="6" className="fill-vermillion" />
                </svg>
                <span className="font-mono text-xs text-ink-faint">
                  Concentric petal symmetry scrubbed to reading scroll
                </span>
              </div>

              <div className="mt-6 flex flex-wrap gap-4">
                <a href="#/studio" data-magnetic className="btn btn-solid text-xs">
                  Read Studio & Philosophy Essay →
                </a>
                <a href="#/draw" data-magnetic className="btn btn-outline text-xs">
                  Open Draw Studio Canvas ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            STAGE 7: INITIATE CONVERSATION CTA (APPLE-STYLE ACTION STAGE)
            ========================================================================= */}
        <section id="contact-section" className="relative px-6 py-24 sm:px-10 lg:px-16 border-t border-paper-edge overflow-hidden">
          {/* Subtle Concentric Orbit Circles in Background */}
          <svg
            data-contact-ripple
            viewBox="-200 -200 400 400"
            className="pointer-events-none absolute -bottom-32 -right-32 h-[500px] w-[500px] opacity-15 overflow-visible select-none"
            aria-hidden="true"
          >
            <circle r="180" className="fill-none stroke-vermillion" strokeWidth="1" strokeDasharray="3 4" />
            <circle r="140" className="fill-none stroke-ink" strokeWidth="0.8" />
            <circle r="90" className="fill-none stroke-vermillion" strokeWidth="1.2" strokeDasharray="2 3" />
            <circle r="40" className="fill-none stroke-ink" strokeWidth="1" />
          </svg>

          <div
            data-contact-banner
            className="relative z-10 mx-auto max-w-6xl rounded-3xl border border-paper-edge bg-paper p-10 sm:p-16 text-center shadow-xs"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-vermillion">
              06 / INITIATE CONVERSATION
            </p>
            <h2 className="display-lg mt-4 text-3xl sm:text-5xl max-w-2xl mx-auto leading-tight">
              Open to backend and full-stack engineering roles.{' '}
              <span className="italic text-vermillion">Say hello.</span>
            </h2>

            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <a href={`mailto:${profile.email}`} data-magnetic className="btn btn-solid text-sm">
                {profile.email}
              </a>
              <a href="#/contact" data-magnetic className="btn btn-outline text-sm">
                Contact Details & Socials →
              </a>
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  )
}
