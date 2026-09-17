import { useRef, useEffect, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import PageLayout from '../components/PageLayout'
import MandalaWatermark from '../components/MandalaWatermark'
import { useSiteData } from '../context/SiteDataContext'

export const slugifyCategory = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export default function SkillsPage() {
  const root = useRef<HTMLDivElement>(null)
  const watermarkRef = useRef<SVGSVGElement>(null)
  const { siteData } = useSiteData()
  const { skillGroups, certifications, education } = siteData

  // Read active category from URL query parameters (e.g. /skills?category=languages)
  const [activeCategory, setActiveCategory] = useState<string>(() => {
    if (typeof window === 'undefined') return ''
    const params = new URLSearchParams(window.location.search)
    return params.get('category')?.toLowerCase() || ''
  })

  // Listen for query parameter / history changes
  useEffect(() => {
    const handleUrlChange = () => {
      const params = new URLSearchParams(window.location.search)
      setActiveCategory(params.get('category')?.toLowerCase() || '')
    }

    window.addEventListener('popstate', handleUrlChange)
    window.addEventListener('hashchange', handleUrlChange)
    return () => {
      window.removeEventListener('popstate', handleUrlChange)
      window.removeEventListener('hashchange', handleUrlChange)
    }
  }, [])

  // Smooth scroll and glow focus to the requested category
  useEffect(() => {
    if (!activeCategory) return

    const timer = setTimeout(() => {
      const targetEl =
        document.getElementById(`skill-cat-${activeCategory}`) ||
        document.getElementById(activeCategory)
      if (targetEl) {
        const top = targetEl.getBoundingClientRect().top + window.scrollY - 110
        window.scrollTo({ top, behavior: 'smooth' })
      }
    }, 180)

    // Automatically clear the focus glow after 5 seconds with a smooth fade
    const autoClearTimer = setTimeout(() => {
      setActiveCategory('')
      if (typeof window !== 'undefined' && window.location.search.includes('category=')) {
        window.history.replaceState(null, '', window.location.pathname)
      }
    }, 5000)

    return () => {
      clearTimeout(timer)
      clearTimeout(autoClearTimer)
    }
  }, [activeCategory])

  const handleSelectCategory = (slug: string) => {
    if (slug === activeCategory || slug === 'all') {
      setActiveCategory('')
      window.history.pushState(null, '', '/skills')
    } else {
      setActiveCategory(slug)
      window.history.pushState(null, '', `/skills?category=${slug}`)
    }
  }

  // GSAP Entrance & Scroll Animations
  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Header entrance
        const tl = gsap.timeline({ defaults: { ease: 'ink' } })

        tl.fromTo(
          '[data-skills-badge]',
          { opacity: 0, y: 14, scale: 0.88 },
          { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'back.out(1.8)', clearProps: 'transform,opacity' },
        )
          .fromTo(
            '[data-skills-title]',
            { opacity: 0, y: 22 },
            { opacity: 1, y: 0, duration: 0.7, clearProps: 'transform,opacity' },
            '-=0.3',
          )
          .fromTo(
            '[data-skills-subtitle]',
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, duration: 0.65, clearProps: 'transform,opacity' },
            '-=0.35',
          )
          .fromTo(
            '[data-skills-filter]',
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, duration: 0.5, stagger: 0.04, clearProps: 'transform,opacity' },
            '-=0.25',
          )

        // 2. Inking divider line
        gsap.fromTo(
          '[data-skills-divider]',
          { drawSVG: '0% 0%' },
          {
            drawSVG: '0% 100%',
            ease: 'none',
            scrollTrigger: {
              trigger: '[data-skills-header]',
              start: 'top 80%',
              end: 'bottom 40%',
              scrub: 0.6,
            },
          },
        )

        // 3. Staggered Skill Cards
        gsap.fromTo(
          '[data-skill-card]',
          { opacity: 0, y: 32, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '[data-skills-grid]',
              start: 'top 85%',
              once: true,
            },
          },
        )

        // 4. Certifications Reveal
        gsap.fromTo(
          '[data-cert-card]',
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.07,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '[data-certs-section]',
              start: 'top 85%',
              once: true,
            },
          },
        )

        // 5. Education Reveal
        gsap.fromTo(
          '[data-edu-card]',
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '[data-edu-section]',
              start: 'top 85%',
              once: true,
            },
          },
        )

        // 6. Watermark Slow Rotation
        if (watermarkRef.current) {
          gsap.to(watermarkRef.current, {
            rotation: -160,
            ease: 'none',
            scrollTrigger: {
              start: 0,
              end: 'max',
              scrub: 1.2,
            },
          })
        }

        // 7. Desktop fine-pointer magnetic interactions (safely clamped)
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          const magneticBtns = root.current?.querySelectorAll<HTMLElement>('[data-magnetic]')
          magneticBtns?.forEach((btn) => {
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
        }
      })
    },
    { scope: root, dependencies: [skillGroups, certifications, education] },
  )

  const isHighlighted = (title: string, id: string) => {
    if (!activeCategory) return false
    const slug = slugifyCategory(title)
    return (
      activeCategory === slug ||
      activeCategory === id ||
      activeCategory === title.toLowerCase() ||
      (activeCategory.includes('cloud') && slug.includes('cloud')) ||
      (activeCategory.includes('devops') && slug.includes('devops'))
    )
  }

  return (
    <PageLayout>
      <div ref={root} className="relative overflow-hidden pb-24">
        {/* Ambient Decorative Geometric Mandala Watermark */}
        <div className="pointer-events-none absolute -top-28 -right-28 z-0 hidden lg:block opacity-[0.05] select-none">
          <MandalaWatermark ref={watermarkRef} size={560} innerOpacity={0.06} />
        </div>

        {/* Page Header */}
        <div data-skills-header className="mx-auto max-w-6xl px-6 pt-12 sm:px-10 lg:px-16">
          <div className="relative border-b border-paper-edge/60 pb-10">
            {/* Header Inking Line */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1000 2"
              className="absolute -bottom-[1px] left-0 w-full h-[2px] overflow-visible pointer-events-none"
            >
              <line
                data-skills-divider
                x1="0"
                y1="1"
                x2="1000"
                y2="1"
                className="stroke-vermillion"
                strokeWidth="2"
              />
            </svg>

            <div
              data-skills-badge
              className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3.5 py-1 font-mono text-xs text-ink-soft shadow-xs"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
              04 / Capabilities & Qualifications
            </div>

            <h1
              data-skills-title
              className="display-xl mt-5 text-[clamp(2.5rem,6.5vw,4.75rem)] font-normal tracking-tight text-ink"
            >
              Toolkit & <span className="italic text-vermillion">Education</span>
            </h1>

            <p
              data-skills-subtitle
              className="mt-4 max-w-2xl text-base text-ink-soft sm:text-lg leading-relaxed text-pretty"
            >
              Core programming languages, distributed backend frameworks, cloud engineering infrastructure,
              industry-standard certifications, and academic background.
            </p>

            {/* Category Quick Filter & Navigation Pills */}
            <div className="mt-8 flex flex-wrap items-center gap-2.5 pt-2">
              <span className="font-mono text-xs text-ink-faint uppercase tracking-wider mr-1">
                Filter:
              </span>
              <button
                type="button"
                data-skills-filter
                onClick={() => handleSelectCategory('all')}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-all duration-200 cursor-pointer ${
                  !activeCategory
                    ? 'bg-ink text-paper shadow-sm font-semibold'
                    : 'border border-paper-edge bg-paper text-ink-soft hover:border-vermillion/40 hover:text-ink'
                }`}
              >
                All Competencies
              </button>
              {skillGroups.map((group) => {
                const slug = slugifyCategory(group.title)
                const active = isHighlighted(group.title, group.id)
                return (
                  <button
                    key={group.id || group.title}
                    type="button"
                    data-skills-filter
                    onClick={() => handleSelectCategory(slug)}
                    className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-vermillion text-paper font-semibold shadow-[0_0_16px_rgba(217,58,32,0.35)]'
                        : 'border border-paper-edge bg-paper text-ink-soft hover:border-vermillion/40 hover:text-ink'
                    }`}
                  >
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-paper animate-ping" />}
                    {group.title}
                  </button>
                )
              })}
              <button
                type="button"
                data-skills-filter
                onClick={() => {
                  const el = document.getElementById('certifications')
                  if (el) {
                    const top = el.getBoundingClientRect().top + window.scrollY - 100
                    window.scrollTo({ top, behavior: 'smooth' })
                  }
                }}
                className="rounded-full border border-paper-edge bg-paper px-3.5 py-1.5 font-mono text-xs text-ink-soft transition-all duration-200 hover:border-vermillion/40 hover:text-ink cursor-pointer"
              >
                Certifications
              </button>
              <button
                type="button"
                data-skills-filter
                onClick={() => {
                  const el = document.getElementById('education')
                  if (el) {
                    const top = el.getBoundingClientRect().top + window.scrollY - 100
                    window.scrollTo({ top, behavior: 'smooth' })
                  }
                }}
                className="rounded-full border border-paper-edge bg-paper px-3.5 py-1.5 font-mono text-xs text-ink-soft transition-all duration-200 hover:border-vermillion/40 hover:text-ink cursor-pointer"
              >
                Education
              </button>
            </div>
          </div>
        </div>

        {/* Section 1: Skill Groups Grid with Smooth Vermillion Ambient Glow on Highlight */}
        <div data-skills-grid className="mx-auto max-w-6xl px-6 pt-16 sm:px-10 lg:px-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="font-mono text-xs tracking-wider text-vermillion uppercase">
                Architecture & Toolset
              </p>
              <h2 className="display-lg mt-1 text-2xl sm:text-3xl text-ink">
                Technical Stacks ({skillGroups.reduce((acc, g) => acc + g.items.length, 0)} Proficiencies)
              </h2>
            </div>
            {activeCategory && (
              <button
                type="button"
                onClick={() => handleSelectCategory('all')}
                className="font-mono text-xs text-vermillion hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>Clear Focus</span>
                <span>✕</span>
              </button>
            )}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
            {skillGroups.map((group, idx) => {
              const slug = slugifyCategory(group.title)
              const highlighted = isHighlighted(group.title, group.id)

              return (
                <div
                  key={group.id || group.title}
                  id={`skill-cat-${slug}`}
                  data-skill-card
                  className={`group relative rounded-3xl p-7 sm:p-8 transition-all duration-500 ${
                    highlighted
                      ? 'border-2 border-vermillion bg-paper shadow-[0_0_40px_rgba(217,58,32,0.3)] ring-4 ring-vermillion/20 scale-[1.01]'
                      : 'border-2 border-paper-edge bg-paper/90 shadow-xs hover:border-vermillion hover:shadow-[0_0_40px_rgba(217,58,32,0.28)] hover:ring-4 hover:ring-vermillion/20 hover:scale-[1.01]'
                  }`}
                >
                  {/* Indicator bar on left edge for highlight and hover */}
                  <div
                    className={`absolute -left-1 top-6 bottom-6 w-2 rounded-full bg-vermillion transition-all duration-500 ${
                      highlighted
                        ? 'opacity-100 shadow-[0_0_12px_rgba(217,58,32,0.7)]'
                        : 'opacity-0 group-hover:opacity-100 group-hover:shadow-[0_0_10px_rgba(217,58,32,0.5)]'
                    }`}
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-edge pb-4">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-vermillion">
                        0{idx + 1}
                      </span>
                      <h3 className="display-lg text-xl sm:text-2xl text-ink">
                        {group.title}
                      </h3>
                    </div>

                    {highlighted ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-vermillion/10 border border-vermillion/30 px-3 py-1 font-mono text-[0.7rem] text-vermillion font-bold animate-pulse">
                        <span className="h-1.5 w-1.5 rounded-full bg-vermillion" />
                        FOCUSED CATEGORY
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-ink-faint">
                        {group.items.length} items
                      </span>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-xs tracking-tight transition-colors ${
                          highlighted
                            ? 'bg-paper-deep border border-vermillion/30 text-ink font-medium shadow-xs'
                            : 'bg-paper-deep/60 border border-paper-edge text-ink-soft hover:border-vermillion/40 hover:text-ink'
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            highlighted ? 'bg-vermillion' : 'bg-ink-faint/60'
                          }`}
                        />
                        {item}
                      </span>
                    ))}
                  </div>

                  {/* Context note for each category */}
                  <div className="mt-6 border-t border-paper-edge/60 pt-4 font-mono text-[0.72rem] text-ink-faint flex items-center justify-between">
                    <span>
                      {slug.includes('lang') && 'Primary engineering & data querying stacks'}
                      {slug.includes('frame') && 'Microservice architecture & persistence layers'}
                      {slug.includes('cloud') && 'Cloud orchestration, serverless & IaC pipelines'}
                      {slug.includes('found') && 'Engineering principles, patterns & distributed fundamentals'}
                    </span>
                    <span className="text-vermillion">●</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Section 2: Professional Certifications */}
        <div id="certifications" data-certs-section className="mx-auto max-w-6xl px-6 pt-24 sm:px-10 lg:px-16">
          <div className="border-t border-paper-edge/70 pt-16">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono text-xs tracking-wider text-vermillion uppercase">
                  Accreditations
                </p>
                <h2 className="display-lg mt-1 text-2xl sm:text-3xl text-ink">
                  Industry Certifications ({certifications.length})
                </h2>
              </div>
              <span className="font-mono text-xs text-ink-faint">
                Verified Cloud & Architecture Credentials
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {certifications.map((cert) => (
                <div
                  key={cert.id || cert.name}
                  data-cert-card
                  className="rounded-2xl border-2 border-paper-edge bg-paper p-6 shadow-xs transition-all duration-500 hover:border-vermillion hover:shadow-[0_0_35px_rgba(217,58,32,0.25)] hover:ring-4 hover:ring-vermillion/20 hover:scale-[1.01] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-ink-faint mb-3">
                      <span className="text-vermillion uppercase tracking-wider font-semibold">
                        {cert.issuer}
                      </span>
                      <span className="rounded-full bg-paper-deep px-2.5 py-0.5 border border-paper-edge">
                        {cert.year}
                      </span>
                    </div>
                    <h3 className="display-lg text-lg text-ink leading-snug">
                      {cert.name}
                    </h3>
                  </div>

                  <div className="mt-6 pt-4 border-t border-paper-edge/60 flex items-center justify-between text-xs font-mono text-ink-faint">
                    <span className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-vermillion" />
                      Active & Verified
                    </span>
                    {cert.url && (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-vermillion hover:underline flex items-center gap-1"
                      >
                        Verify ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section 3: Education & Academic Credentials */}
        <div id="education" data-edu-section className="mx-auto max-w-6xl px-6 pt-24 sm:px-10 lg:px-16">
          <div className="border-t border-paper-edge/70 pt-16">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono text-xs tracking-wider text-vermillion uppercase">
                  Academics & Formation
                </p>
                <h2 className="display-lg mt-1 text-2xl sm:text-3xl text-ink">
                  Education & Foundations
                </h2>
              </div>
              <span className="font-mono text-xs text-ink-faint">
                Computer Science & Engineering
              </span>
            </div>

            <div className="space-y-6">
              {education.map((item) => (
                <div
                  key={item.id || item.school}
                  data-edu-card
                  className="rounded-3xl border-2 border-paper-edge bg-paper p-8 shadow-xs transition-all duration-500 hover:border-vermillion hover:shadow-[0_0_35px_rgba(217,58,32,0.22)] hover:ring-4 hover:ring-vermillion/20 hover:scale-[1.005]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-paper-edge/60 pb-4">
                    <div>
                      <h3 className="display-lg text-xl sm:text-2xl text-ink">
                        {item.detail}
                      </h3>
                      <p className="mt-1 text-base font-medium text-vermillion">
                        {item.school}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-xs">
                      <span className="rounded-full border border-paper-edge bg-paper-deep px-3.5 py-1 text-ink-soft">
                        {item.period}
                      </span>
                      {item.score && (
                        <span className="rounded-full bg-vermillion/10 border border-vermillion/30 px-3.5 py-1 text-vermillion font-bold">
                          {item.score}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-ink-soft leading-relaxed">
                    Coursework focused on Object-Oriented Programming, Data Structures & Algorithms,
                    Distributed Database Systems, Computer Networks, and Software Engineering Methodologies.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section 4: Creative & Career Bridge CTAs */}
        <div className="mx-auto max-w-6xl px-6 pt-24 sm:px-10 lg:px-16">
          <div className="rounded-3xl border border-paper-edge bg-paper-deep/40 p-10 sm:p-14 text-center shadow-xs">
            <h3 className="display-lg text-2xl sm:text-3xl text-ink">
              Ready to explore systems or creative inkwork?
            </h3>
            <p className="mt-3 text-sm text-ink-soft max-w-lg mx-auto leading-relaxed">
              Discover the full career experience timeline or explore the meditative geometry of the Studio.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a href="/work" data-magnetic className="btn btn-solid text-xs">
                Inspect Career Timeline →
              </a>
              <a href="/projects" data-magnetic className="btn btn-outline text-xs">
                View Architectural Projects
              </a>
              <a href="/studio" data-magnetic className="btn btn-outline text-xs">
                Explore Studio & Art ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
