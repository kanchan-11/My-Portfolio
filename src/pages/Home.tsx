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
  const skillsRef = useRef<HTMLElement>(null)
  const studioRef = useRef<HTMLElement>(null)
  const contactRef = useRef<HTMLElement>(null)
  const watermarkRef = useRef<SVGSVGElement>(null)
  const studioWatermarkRef = useRef<SVGSVGElement>(null)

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
      : (header.brandLast === 'Agarwal' ? 'Agrawal' : (header.brandLast || 'Agrawal'))
  const currentJob = experiences[0]

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // -----------------------------------------------------------------
        // 1. HERO ENTRANCE: Reliable fromTo with clearProps
        // -----------------------------------------------------------------
        const heroTl = gsap.timeline({ defaults: { ease: 'ink' } })

        heroTl
          .fromTo(
            '[data-hero-badge]',
            { opacity: 0, y: 14, scale: 0.9 },
            { opacity: 1, y: 0, scale: 1, duration: 0.6, clearProps: 'transform,opacity' },
          )
          .fromTo(
            '[data-hero-title]',
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.8, clearProps: 'transform,opacity' },
            '-=0.35',
          )
          .fromTo(
            '[data-hero-fade]',
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, clearProps: 'transform,opacity' },
            '-=0.4',
          )

        // Hero Exit Parallax Scrub (starts only after scrolling 60px past top)
        if (heroRef.current) {
          gsap.to('[data-hero-copy]', {
            yPercent: -18,
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: heroRef.current,
              start: '60px top',
              end: 'bottom top',
              scrub: 0.5,
            },
          })

          gsap.to('[data-hero-mandala]', {
            yPercent: 12,
            scale: 1.06,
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
              end: '20% top',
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
        // 2. ARCHITECTURAL TELEMETRY: Staggered Cards & Animated Counters
        // -----------------------------------------------------------------
        if (telemetryRef.current) {
          gsap.fromTo(
            '[data-telemetry-card]',
            { y: 35, opacity: 0, scale: 0.96 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.7,
              stagger: 0.1,
              ease: 'ink',
              clearProps: 'transform,opacity',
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
        // 3. CURRENT STATION: Aligned Inking Spine & Spring Bullets
        // -----------------------------------------------------------------
        if (stationRef.current) {
          gsap.fromTo(
            '[data-station-card]',
            { y: 32, opacity: 0, scale: 0.98 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.75,
              ease: 'ink',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: stationRef.current,
                start: 'top 80%',
                once: true,
              },
            },
          )

          // Vertical inking spine draws itself exactly down the center line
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

          // Markers spring pop directly on top of the line
          gsap.fromTo(
            '[data-station-bullet]',
            { scale: 0, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.45,
              stagger: 0.1,
              ease: 'back.out(2)',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: '[data-station-spine-track]',
                start: 'top 75%',
                once: true,
              },
            },
          )
        }

        // -----------------------------------------------------------------
        // 4. SKILLS SECTION: Inking Line, Header Reveal, & Card Stagger
        // -----------------------------------------------------------------
        if (skillsRef.current) {
          gsap.fromTo(
            '[data-skills-line]',
            { drawSVG: '0% 0%' },
            {
              drawSVG: '0% 100%',
              ease: 'none',
              scrollTrigger: {
                trigger: skillsRef.current,
                start: 'top 85%',
                end: 'top 45%',
                scrub: 0.5,
              },
            },
          )

          gsap.fromTo(
            '[data-skills-head]',
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              ease: 'ink',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: skillsRef.current,
                start: 'top 80%',
                once: true,
              },
            },
          )

          gsap.fromTo(
            '[data-skill-group]',
            { y: 35, opacity: 0, scale: 0.96 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.65,
              stagger: 0.08,
              ease: 'ink',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: skillsRef.current,
                start: 'top 75%',
                once: true,
              },
            },
          )

          gsap.fromTo(
            '[data-skill-bullet]',
            { scale: 0, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.35,
              stagger: 0.02,
              ease: 'back.out(2)',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: skillsRef.current,
                start: 'top 70%',
                once: true,
              },
            },
          )
        }

        // -----------------------------------------------------------------
        // 5. STUDIO & PHILOSOPHY: Smooth Image Motion, Inking & Copy Stagger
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

          // Silky-smooth vertical parallax on outer container
          gsap.fromTo(
            '[data-studio-parallax]',
            { yPercent: 4 },
            {
              yPercent: -4,
              ease: 'none',
              scrollTrigger: {
                trigger: studioRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            },
          )

          // Smooth progressive zoom in / zoom out scrubbed across the section
          gsap.fromTo(
            '[data-studio-photo]',
            { scale: 1.08 },
            {
              scale: 1.0,
              ease: 'none',
              scrollTrigger: {
                trigger: studioRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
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

          // Studio Copy reveals: badge, headline, paragraphs, action links
          const studioTl = gsap.timeline({
            scrollTrigger: {
              trigger: studioRef.current,
              start: 'top 75%',
              once: true,
            },
          })

          studioTl
            .fromTo(
              '[data-studio-badge]',
              { opacity: 0, scale: 0.85 },
              { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)', clearProps: 'transform,opacity' },
            )
            .fromTo(
              '[data-studio-title]',
              { opacity: 0, y: 24 },
              { opacity: 1, y: 0, duration: 0.7, ease: 'ink', clearProps: 'transform,opacity' },
              '-=0.3',
            )
            .fromTo(
              '[data-studio-p]',
              { opacity: 0, y: 18 },
              { opacity: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'ink', clearProps: 'transform,opacity' },
              '-=0.35',
            )
            .fromTo(
              '[data-studio-actions]',
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.5, ease: 'ink', clearProps: 'transform,opacity' },
              '-=0.2',
            )

          if (studioWatermarkRef.current) {
            gsap.to(studioWatermarkRef.current, {
              rotation: 120,
              ease: 'none',
              scrollTrigger: {
                trigger: studioRef.current,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            })
          }
        }

        // -----------------------------------------------------------------
        // 6. CONTACT CTA: Orbit & Staggered Reveal
        // -----------------------------------------------------------------
        if (contactRef.current) {
          const contactTl = gsap.timeline({
            scrollTrigger: {
              trigger: contactRef.current,
              start: 'top 80%',
              once: true,
            },
          })

          contactTl
            .fromTo(
              '[data-contact-banner]',
              { y: 32, opacity: 0, scale: 0.97 },
              { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'ink', clearProps: 'transform,opacity' },
            )
            .fromTo(
              '[data-contact-badge]',
              { opacity: 0, scale: 0.85 },
              { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.7)', clearProps: 'transform,opacity' },
              '-=0.4',
            )
            .fromTo(
              '[data-contact-title]',
              { opacity: 0, y: 20 },
              { opacity: 1, y: 0, duration: 0.65, ease: 'ink', clearProps: 'transform,opacity' },
              '-=0.3',
            )
            .fromTo(
              '[data-contact-buttons]',
              { opacity: 0, y: 14 },
              { opacity: 1, y: 0, duration: 0.5, ease: 'ink', clearProps: 'transform,opacity' },
              '-=0.3',
            )
        }

        gsap.to('[data-contact-ripple]', {
          rotation: 360,
          ease: 'none',
          duration: 40,
          repeat: -1,
        })

        // -----------------------------------------------------------------
        // 7. MAGNETIC BUTTONS & SMOOTH PHOTO TILT (Desktop fine pointer only)
        // -----------------------------------------------------------------
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          gsap.utils.toArray<HTMLElement>('[data-magnetic]').forEach((btn) => {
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
          })

          // 3D tactile tilt on the inner sketchbook photo card (isolated from scroll)
          const photoCard = document.querySelector<HTMLElement>('[data-studio-tilt]')
          if (photoCard) {
            const rx = gsap.quickTo(photoCard, 'rotationX', { duration: 0.6, ease: 'power3.out' })
            const ry = gsap.quickTo(photoCard, 'rotationY', { duration: 0.6, ease: 'power3.out' })

            const onPhotoMove = (e: MouseEvent) => {
              const rect = photoCard.getBoundingClientRect()
              const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
              const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
              ry(nx * 7)
              rx(-ny * 7)
            }

            const onPhotoLeave = () => {
              rx(0)
              ry(0)
            }

            photoCard.addEventListener('mousemove', onPhotoMove)
            photoCard.addEventListener('mouseleave', onPhotoLeave)
          }
        }
      })
    },
    { scope: root, dependencies: [profile.name, profile.role, profile.tagline, header.brandFirst, header.brandLast] },
  )

  return (
    <PageLayout>
      <div ref={root} className="relative w-full max-w-full overflow-x-clip">
        {/* Background Geometric Mandala Watermark (Floating Orbit) */}
        <div className="pointer-events-none absolute -top-32 -right-32 z-0 hidden opacity-40 lg:block overflow-hidden">
          <MandalaWatermark ref={watermarkRef} size={580} innerOpacity={0.05} />
        </div>

        {/* =========================================================================
            STAGE 1: HERO EXHIBITION (WARM PARCHMENT CANVAS)
            ========================================================================= */}
        <section
          ref={heroRef}
          className="relative flex min-h-[90vh] w-full max-w-full overflow-x-clip items-center px-6 pt-8 pb-16 sm:px-10 lg:px-16"
        >
          <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div data-hero-copy>
              {/* Location & Role Pill Badge */}
              <div
                data-hero-badge
                className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/70 px-4 py-1.5 font-mono text-xs text-ink-soft shadow-xs"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
                {profile.role || 'Backend & Cloud Engineer'} · {(profile.location || 'Lucknow').split(',')[0]}
              </div>

              {/* Display Headline with Apple-Tight Tracking */}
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
                {profile.tagline || 'I build the parts nobody sees — the APIs, the pipelines, the workflows that quietly move data at 3am.'}
              </p>

              {/* CTAs with active scale & magnetic cursor pull */}
              <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-4 sm:gap-5">
                <a href="/work" data-magnetic className="btn btn-solid">
                  Explore Career & Roles
                </a>
                <a href="#projects-gallery" data-magnetic className="btn btn-outline">
                  View Exhibited Projects ↓
                </a>
                <a
                  href={profile.resume || '/Kanchan-Agarwal-Resume.pdf'}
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
              className="mx-auto w-full max-w-[28rem] will-change-transform"
            >
              <Mandala withChains interactive className="w-full drop-shadow-2xl" />
            </div>
          </div>

          {/* Scroll Cue indicator */}
          <div
            data-scroll-cue
            className="absolute bottom-4 left-1/2 -translate-x-1/2 hidden lg:flex flex-col items-center gap-1.5 text-ink-faint"
          >
            <span className="font-mono text-[0.65rem] uppercase tracking-widest">
              Scroll To Explore
            </span>
            <span className="h-7 w-px bg-gradient-to-b from-ink-faint via-vermillion to-transparent animate-pulse" />
          </div>
        </section>

        {/* =========================================================================
            STAGE 2: ARCHITECTURAL TELEMETRY (NEAR-BLACK DARK TILE CANVAS PER DESIGN.MD)
            ========================================================================= */}
        <section
          ref={telemetryRef}
          data-dark-surface="true"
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
                  href="/work"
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

                {/* Living Inking Spine Track: Line and Bullet points 100% aligned on top of each other */}
                <div data-station-spine-track className="relative mt-8">
                  {/* Background Track Line: fixed at x = 7px */}
                  <div className="absolute top-3 bottom-3 left-[7px] w-[2px] bg-paper-edge/70" />

                  {/* Scrubbed Vermillion Progress Spine: positioned directly at x = 7px */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 2 100"
                    preserveAspectRatio="none"
                    className="absolute top-3 bottom-3 left-[7px] h-[calc(100%-1.5rem)] w-[2px] overflow-visible"
                  >
                    <line
                      data-station-spine
                      x1="1"
                      y1="0"
                      x2="1"
                      y2="100"
                      className="stroke-vermillion"
                      strokeWidth="2"
                    />
                  </svg>

                  {/* Bullet points and description text */}
                  <ul className="space-y-6 pl-8">
                    {currentJob.points.slice(0, 3).map((point, idx) => (
                      <li key={idx} className="relative text-base leading-relaxed text-ink-soft">
                        {/* Bullet Dot: 16px wide, centered at x = 8px (left-0, which is exactly where left-[7px] + 1px sits) */}
                        <span
                          data-station-bullet
                          className="absolute -left-8 top-1.5 h-4 w-4 rounded-full bg-vermillion ring-4 ring-paper shadow-xs"
                        />
                        <p>{point}</p>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-10 border-t border-paper-edge/60 pt-6 flex flex-wrap items-center justify-between gap-4">
                  <span className="font-mono text-xs text-ink-faint">
                    Technologies: Java, Spring Boot, Azure Logic Apps, CI/CD YAML, Bicep
                  </span>
                  <a href="/work" data-magnetic className="btn btn-outline py-2 px-5 text-xs">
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
        <section
          ref={skillsRef}
          id="skills-section"
          className="relative px-6 py-24 sm:px-10 lg:px-16 border-t border-paper-edge overflow-hidden"
        >
          {/* Scrubbed inking line SVG that draws across on scroll */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 4"
            className="absolute top-0 left-0 w-full h-1 overflow-visible pointer-events-none"
          >
            <line
              data-skills-line
              x1="0"
              y1="2"
              x2="1200"
              y2="2"
              className="stroke-vermillion"
              strokeWidth="2"
            />
          </svg>

          <div className="mx-auto max-w-6xl">
            <div data-skills-head className="flex flex-wrap items-end justify-between gap-4 mb-12">
              <div>
                <p className="font-mono text-xs tracking-wider text-vermillion uppercase">
                  04 / TOOLKIT & ARCHITECTURE
                </p>
                <h2 className="display-lg mt-2 text-3xl sm:text-4xl">What I reach for</h2>
              </div>
              <a
                href="/skills"
                data-magnetic
                className="font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:text-vermillion"
              >
                View Full Skills, Certs & Education →
              </a>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {skillGroups.map((group) => {
                const slug = group.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
                return (
                  <a
                    key={group.id || group.title}
                    href={`/skills?category=${slug}`}
                    data-skill-group
                    title={`Explore ${group.title} details on Skills page`}
                    className="group flex flex-col justify-between rounded-2xl border border-paper-edge bg-paper p-6 shadow-xs transition-[border-color,box-shadow,transform] duration-300 hover:border-vermillion/50 hover:shadow-md hover:-translate-y-1 block cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-paper-edge pb-3">
                        <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion">
                          {group.title}
                        </h3>
                        <span className="font-mono text-[0.65rem] text-ink-faint group-hover:text-vermillion group-hover:translate-x-0.5 transition-all">
                          Explore →
                        </span>
                      </div>
                      <ul className="mt-4 space-y-2">
                        {group.items.slice(0, 5).map((item) => (
                          <li key={item} className="text-sm text-ink-soft flex items-center gap-2.5">
                            <span data-skill-bullet className="h-1.5 w-1.5 rounded-full bg-ink-faint/60 group-hover:bg-vermillion/80 transition-colors" />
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
                    <div className="mt-5 pt-3 border-t border-paper-edge/50 flex items-center justify-between font-mono text-[0.68rem] text-ink-faint group-hover:text-vermillion transition-colors">
                      <span>Click to focus section</span>
                      <span>↗</span>
                    </div>
                  </a>
                )
              })}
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
          {/* Subtle Rotating Watermark Mandala in Studio Background */}
          <div className="pointer-events-none absolute -right-28 -bottom-28 z-0 hidden lg:block opacity-[0.06] overflow-hidden select-none">
            <MandalaWatermark ref={studioWatermarkRef} size={460} innerOpacity={0.06} />
          </div>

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

          <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[0.85fr_1.15fr]">
            {/* Sketchbook Artwork with smooth 3D tactile tilt on desktop */}
            <div data-studio-parallax className="relative will-change-transform">
              <div
                data-studio-tilt
                style={{ transformStyle: 'preserve-3d', perspective: '1000px', willChange: 'transform' }}
                className="overflow-hidden rounded-2xl border border-paper-edge shadow-2xl bg-paper cursor-crosshair"
              >
                <img
                  data-studio-photo
                  src={studio.photoUrl || '/mandala-art2.png'}
                  alt={studio.photoAlt || 'Mandala artwork sketchbook'}
                  className="aspect-[3/4] w-full object-cover block will-change-transform"
                />
              </div>
              <p className="eyebrow mt-3 text-xs text-center sm:text-left">
                {studio.photoCaption || 'Physical sketchbook · Japanese archival ink on warm paper'}
              </p>
            </div>

            <div>
              <div
                data-studio-badge
                className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper px-3 py-1 font-mono text-[0.7rem] text-vermillion uppercase tracking-wider"
              >
                05 / CREATIVE PHILOSOPHY
              </div>

              <h2 data-studio-title className="display-lg mt-4 text-3xl sm:text-5xl leading-tight">
                The other thing I do with a fine tip
              </h2>

              <p data-studio-p className="mt-6 text-base leading-relaxed text-ink-soft sm:text-lg">
                {studio.paragraphs[0] ||
                  'A mandala is thousands of small marks that have to agree with each other. No single stroke is interesting. Skip one and the ring is wrong four hours later, and you cannot undo ink.'}
              </p>

              <p data-studio-p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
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

              <div data-studio-actions className="mt-6 flex flex-wrap gap-4 sm:gap-5">
                <a href="/studio" data-magnetic className="btn btn-solid text-xs">
                  Read Studio & Philosophy Essay →
                </a>
                <a href="/draw" data-magnetic className="btn btn-outline text-xs">
                  Open Draw Studio Canvas ↗
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            STAGE 7: INITIATE CONVERSATION CTA (APPLE-STYLE ACTION STAGE)
            ========================================================================= */}
        <section
          ref={contactRef}
          id="contact-section"
          className="relative px-6 py-24 sm:px-10 lg:px-16 border-t border-paper-edge overflow-hidden"
        >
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
            <p data-contact-badge className="font-mono text-xs uppercase tracking-widest text-vermillion">
              06 / INITIATE CONVERSATION
            </p>
            <h2 data-contact-title className="display-lg mt-4 text-3xl sm:text-5xl max-w-2xl mx-auto leading-tight">
              Open to backend and full-stack engineering roles.{' '}
              <span className="italic text-vermillion">Say hello.</span>
            </h2>

            <div data-contact-buttons className="mt-9 flex flex-wrap justify-center gap-4 sm:gap-5">
              <a href={`mailto:${profile.email}`} data-magnetic className="btn btn-solid text-sm">
                {profile.email}
              </a>
              <a href="/contact" data-magnetic className="btn btn-outline text-sm">
                Contact Details & Socials →
              </a>
            </div>
          </div>
        </section>
      </div>
    </PageLayout>
  )
}
