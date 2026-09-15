import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSiteData } from '../context/SiteDataContext'
import PageLayout from '../components/PageLayout'

export default function ContactPage() {
  const root = useRef<HTMLDivElement>(null)
  const { siteData } = useSiteData()
  const { contact, profile, socialLinks } = siteData

  const email = contact.email || profile.email
  const phone = contact.phone || profile.phone

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Rotating concentric ripple SVG watermark in the background
        gsap.to('[data-contact-ripple]', {
          rotation: 360,
          ease: 'none',
          duration: 45,
          repeat: -1,
        })

        // 2. Staggered header entrance (eyebrow badge, display headline, description)
        const headerTl = gsap.timeline({ defaults: { ease: 'ink' } })
        headerTl
          .fromTo(
            '[data-contact-badge]',
            { opacity: 0, scale: 0.85, y: 10 },
            { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'back.out(1.7)', clearProps: 'transform,opacity' },
          )
          .fromTo(
            '[data-contact-title]',
            { opacity: 0, y: 24 },
            { opacity: 1, y: 0, duration: 0.75, ease: 'ink', clearProps: 'transform,opacity' },
            '-=0.3',
          )
          .fromTo(
            '[data-contact-desc]',
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.65, ease: 'ink', clearProps: 'transform,opacity' },
            '-=0.35',
          )

        // 3. Staggered entrance for Direct Contact card, Availability status card, and Social Links card
        gsap.fromTo(
          '[data-contact-card]',
          { y: 32, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.75,
            stagger: 0.1,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '[data-contact-grid]',
              start: 'top 85%',
              once: true,
            },
          },
        )

        // 4. Social links list with staggered item entrances
        gsap.fromTo(
          '[data-social-item]',
          { opacity: 0, x: -14 },
          {
            opacity: 1,
            x: 0,
            duration: 0.45,
            stagger: 0.05,
            ease: 'ink',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: '[data-social-list]',
              start: 'top 90%',
              once: true,
            },
          },
        )

        // 5. Magnetic pill buttons for direct email, telephone, and resume download (desktop fine-pointer)
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
          const magneticBtns = root.current?.querySelectorAll<HTMLElement>('[data-magnetic]')
          magneticBtns?.forEach((btn) => {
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
        }
      })
    },
    { scope: root, dependencies: [contact, profile, socialLinks] },
  )

  return (
    <PageLayout>
      <div ref={root} className="relative overflow-hidden">
        {/* Rotating Concentric Ripple SVG Watermark in background */}
        <svg
          data-contact-ripple
          viewBox="-200 -200 400 400"
          className="pointer-events-none absolute -bottom-28 -right-28 h-[560px] w-[560px] opacity-15 overflow-visible select-none z-0"
          aria-hidden="true"
        >
          <circle r="180" className="fill-none stroke-vermillion" strokeWidth="1" strokeDasharray="3 4" />
          <circle r="140" className="fill-none stroke-ink" strokeWidth="0.8" />
          <circle r="90" className="fill-none stroke-vermillion" strokeWidth="1.2" strokeDasharray="2 3" />
          <circle r="40" className="fill-none stroke-ink" strokeWidth="1" />
        </svg>

        <div className="relative z-10 mx-auto max-w-6xl px-6 pt-12 pb-28 sm:px-10 lg:px-16">
          <div data-contact-header className="border-b border-paper-edge/60 pb-8 mb-16">
            <div
              data-contact-badge
              className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3 py-0.5 font-mono text-xs text-ink-soft"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
              {contact.eyebrow || '05 — Contact & Inquiries'}
            </div>
            <h1
              data-contact-title
              className="display-xl mt-4 max-w-3xl text-[clamp(2.5rem,6vw,4.5rem)] font-normal text-pretty"
            >
              {contact.headingPrefix || 'Open to backend and full-stack roles.'}{' '}
              <span className="italic text-vermillion">{contact.headingHighlight || 'Say hello.'}</span>
            </h1>
            <p data-contact-desc className="mt-4 max-w-2xl text-lg text-ink-soft">
              Whether you are discussing a new project, hiring for a backend engineering role, or just want to chat about cloud pipelines or mandala art.
            </p>
          </div>

          <div data-contact-grid className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-8">
              {/* Direct Contact Card */}
              <div
                data-contact-card
                className="rounded-2xl border border-paper-edge bg-paper-deep/30 p-8 sm:p-10 shadow-xs"
              >
                <h2 className="font-mono text-xs uppercase tracking-widest text-vermillion">
                  Direct Contact
                </h2>
                <div className="mt-6 flex flex-wrap gap-4">
                  {email && (
                    <a
                      href={`mailto:${email}`}
                      data-magnetic
                      className="btn btn-solid text-sm transition-colors"
                    >
                      {email}
                    </a>
                  )}
                  {phone && (
                    <a
                      href={`tel:${phone.replace(/\s/g, '')}`}
                      data-magnetic
                      className="btn btn-outline text-sm transition-colors"
                    >
                      {phone}
                    </a>
                  )}
                </div>
                <p className="mt-6 font-mono text-xs text-ink-faint">
                  Based in {profile.location} · Available for local and remote opportunities.
                </p>
              </div>

              {/* Availability Status Card */}
              <div
                data-contact-card
                className="rounded-2xl border border-paper-edge bg-paper-deep/30 p-8 shadow-xs"
              >
                <h3 className="font-mono text-xs uppercase tracking-widest text-ink-soft">
                  Availability & Status
                </h3>
                <dl className="mt-4 space-y-3 font-mono text-xs text-ink-soft">
                  <div className="flex justify-between border-b border-paper-edge/60 pb-2">
                    <dt className="text-ink-faint">Current Focus:</dt>
                    <dd className="text-ink font-medium">Backend & Cloud Engineering</dd>
                  </div>
                  <div className="flex justify-between border-b border-paper-edge/60 pb-2">
                    <dt className="text-ink-faint">Notice Period / Timing:</dt>
                    <dd className="text-ink font-medium">Available for Discussion</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink-faint">Preferred Roles:</dt>
                    <dd className="text-ink font-medium">Backend, Cloud, Full-Stack</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Social Links Card */}
            <div
              data-contact-card
              className="rounded-2xl border border-paper-edge bg-paper p-8 sm:p-10 shadow-sm"
            >
              <h2 className="font-mono text-xs uppercase tracking-widest text-vermillion">
                Professional & Social Links
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                Connect across professional and developer platforms:
              </p>

              <ul data-social-list className="mt-6 divide-y divide-paper-edge">
                {socialLinks.map((link) => (
                  <li key={link.id || link.label} data-social-item className="py-4">
                    <a
                      href={link.href}
                      target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                      rel="noreferrer"
                      className="group flex items-center justify-between font-mono text-sm tracking-wide text-ink transition-colors duration-180 hover:text-vermillion"
                    >
                      <span>{link.label}</span>
                      <span className="text-ink-faint transition-[transform,color] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-vermillion">
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-paper-edge pt-6 text-center">
                <a
                  href={profile.resume}
                  download
                  data-magnetic
                  className="btn btn-outline w-full justify-center text-xs transition-colors"
                >
                  Download Official Résumé (PDF) ↓
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
