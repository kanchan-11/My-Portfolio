import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import PageLayout from '../components/PageLayout'
import MandalaWatermark from '../components/MandalaWatermark'
import { useSiteData } from '../context/SiteDataContext'

export default function SitemapPage() {
  const root = useRef<HTMLDivElement>(null)
  const watermarkRef = useRef<SVGSVGElement>(null)
  const { siteData } = useSiteData()
  const { profile, projects, skillGroups } = siteData

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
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

        const tl = gsap.timeline({ defaults: { ease: 'ink' } })
        tl.fromTo(
          '[data-sitemap-badge]',
          { opacity: 0, y: 10, scale: 0.9 },
          { opacity: 1, y: 0, scale: 1, duration: 0.5, clearProps: 'transform,opacity' },
        )
          .fromTo(
            '[data-sitemap-title]',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.65, clearProps: 'transform,opacity' },
            '-=0.25',
          )
          .fromTo(
            '[data-sitemap-desc]',
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.6, clearProps: 'transform,opacity' },
            '-=0.3',
          )
          .fromTo(
            '[data-sitemap-section]',
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, clearProps: 'transform,opacity' },
            '-=0.2',
          )
      })
    },
    { scope: root },
  )

  const sitemapGroups = [
    {
      title: 'Main Portals',
      description: 'Primary landing pages and interactive creative applications.',
      items: [
        {
          title: 'Home Portal',
          href: '/',
          description: 'Overview of engineering background, featured highlights, and biography.',
          badge: 'Priority 1.0',
        },
        {
          title: 'Draw — Mandala Studio',
          href: '/draw',
          description: 'Interactive radial drawing tool with rotational symmetry, stroke adjustments, and PNG export.',
          badge: 'Priority 0.7',
        },
      ],
    },
    {
      title: 'Engineering & Experience',
      description: 'Career history, industry roles, and software projects.',
      items: [
        {
          title: 'Career & Experience Timeline',
          href: '/work',
          description: 'Software engineering roles at Adrosonic IT Consultancy, EshieldIT, and community leadership.',
          badge: 'Priority 0.9',
        },
        {
          title: 'Projects Showcase',
          href: '/projects',
          description: `Deep dives into production architectures (${projects.map((p) => p.name).join(', ')}).`,
          badge: 'Priority 0.9',
        },
      ],
    },
    {
      title: 'Technical Skills & Credentials',
      description: 'Modular tech stacks, cloud tools, certifications, and academic degrees.',
      items: [
        {
          title: 'Skills Hub (All Categories)',
          href: '/skills',
          description: 'Master view of all languages, frameworks, cloud tooling, and software foundations.',
          badge: 'Priority 0.8',
        },
        ...skillGroups.map((group) => ({
          title: `${group.title} Stack`,
          href: `/skills?category=${encodeURIComponent(group.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))}`,
          description: `Focused overview of ${group.items.slice(0, 4).join(', ')} and related tools.`,
          badge: 'Category Deep-link',
        })),
        {
          title: 'Professional Certifications',
          href: '/skills#certifications',
          description: 'Verified credentials in Azure Fundamentals, Spring Boot, .NET Core, and DSA.',
          badge: 'Anchored',
        },
        {
          title: 'Education & Academics',
          href: '/skills#education',
          description: 'B.Tech in Computer Science & Engineering (CGPA 8.3) and foundational schooling.',
          badge: 'Anchored',
        },
      ],
    },
    {
      title: 'Art, Writing & Media',
      description: 'Artistic philosophy and geometric pen-and-ink mandala essays.',
      items: [
        {
          title: 'The Studio & Art Essay',
          href: '/studio',
          description: 'The philosophy of concentric repetition, pen-and-ink patience, and structural parallels to backend systems.',
          badge: 'Priority 0.8',
        },
      ],
    },
    {
      title: 'Contact, Verification & Documents',
      description: 'Inquiries, resume files, and verified social profiles.',
      items: [
        {
          title: 'Contact Kanchan',
          href: '/contact',
          description: 'Direct communication channels, email, and inquiry form for engineering roles.',
          badge: 'Priority 0.8',
        },
        {
          title: 'Curriculum Vitae (PDF)',
          href: profile.resume || '/Kanchan-Agarwal-Resume.pdf',
          description: 'Printable professional resume detailing two years of cloud engineering experience.',
          badge: 'Static Asset',
        },
        {
          title: 'LinkedIn Profile',
          href: 'https://www.linkedin.com/in/kanchan-agarwal29',
          description: 'Professional network, verified endorsements, and career updates.',
          badge: 'External URL',
        },
        {
          title: 'GitHub Repositories',
          href: 'https://github.com/',
          description: 'Source code repositories, pull requests, and open-source contributions.',
          badge: 'External URL',
        },
      ],
    },
  ]

  return (
    <PageLayout>
      <div ref={root} className="relative min-h-screen pb-24">
        {/* Floating Decorative Mandala Watermark */}
        <div className="pointer-events-none fixed right-0 top-1/4 -z-10 translate-x-1/3 opacity-15">
          <MandalaWatermark ref={watermarkRef} size={640} />
        </div>

        {/* Header Hero */}
        <section className="mx-auto max-w-6xl px-6 pt-12 pb-10 sm:px-10 lg:px-16">
          <div className="max-w-3xl">
            <span
              data-sitemap-badge
              className="inline-flex items-center gap-2 rounded-full border border-vermillion/40 bg-vermillion/5 px-3.5 py-1 font-mono text-xs tracking-wider text-vermillion uppercase"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
              Index & Directory
            </span>

            <h1 data-sitemap-title className="display-lg mt-4 text-3xl sm:text-5xl text-ink">
              Site Map & <span className="italic text-vermillion">Index</span>
            </h1>

            <p data-sitemap-desc className="mt-4 font-mono text-sm leading-relaxed text-ink-soft">
              A comprehensive directory of all accessible pages, category deep-links, and crawler index endpoints on{' '}
              <strong className="text-ink font-semibold">{profile.name}</strong>’s portfolio.
            </p>

            {/* Quick Engine Links */}
            <div className="mt-6 flex flex-wrap gap-3 font-mono text-xs">
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-paper-edge bg-paper-deep/60 px-3 py-2 text-ink hover:border-vermillion hover:text-vermillion transition-colors"
              >
                <span>📄</span>
                <span>View XML Sitemap (sitemap.xml)</span>
              </a>
              <a
                href="/robots.txt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-paper-edge bg-paper-deep/60 px-3 py-2 text-ink hover:border-vermillion hover:text-vermillion transition-colors"
              >
                <span>🤖</span>
                <span>View Robots Directive (robots.txt)</span>
              </a>
            </div>
          </div>
        </section>

        {/* Indexation Summary Bar */}
        <section className="mx-auto max-w-6xl px-6 pb-12 sm:px-10 lg:px-16">
          <div className="grid grid-cols-2 gap-4 rounded-xl border border-paper-edge bg-paper-deep/40 p-4 sm:grid-cols-4 font-mono text-xs">
            <div>
              <span className="block text-ink-faint">Canonical Domain</span>
              <span className="font-semibold text-ink break-all">me.kanchan.online</span>
            </div>
            <div>
              <span className="block text-ink-faint">Index Status</span>
              <span className="font-semibold text-emerald-600 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Indexed & Crawlable
              </span>
            </div>
            <div>
              <span className="block text-ink-faint">Sitemap Protocol</span>
              <span className="font-semibold text-ink">Sitemaps.org 0.9 XML</span>
            </div>
            <div>
              <span className="block text-ink-faint">Admin Route</span>
              <span className="font-semibold text-amber-700">Excluded (noindex)</span>
            </div>
          </div>
        </section>

        {/* Hierarchical Sitemap Groups */}
        <section className="mx-auto max-w-6xl px-6 sm:px-10 lg:px-16">
          <div className="space-y-12">
            {sitemapGroups.map((group, groupIdx) => (
              <div
                key={groupIdx}
                data-sitemap-section
                className="rounded-2xl border border-paper-edge bg-paper/60 p-6 sm:p-8 backdrop-blur-sm shadow-xs"
              >
                <div className="border-b border-paper-edge/70 pb-4">
                  <h2 className="display-lg text-xl sm:text-2xl text-ink">
                    {group.title}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-ink-soft">
                    {group.description}
                  </p>
                </div>

                <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  {group.items.map((item, itemIdx) => {
                    const isExternal = item.href.startsWith('http')
                    return (
                      <li key={itemIdx}>
                        <a
                          href={item.href}
                          target={isExternal ? '_blank' : undefined}
                          rel={isExternal ? 'noreferrer noopener' : undefined}
                          className="group block h-full rounded-xl border border-paper-edge/70 bg-paper-deep/30 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-vermillion hover:bg-paper hover:shadow-sm"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="font-semibold text-sm text-ink group-hover:text-vermillion transition-colors flex items-center gap-1.5">
                              {item.title}
                              {isExternal && (
                                <span className="text-xs text-ink-faint font-normal">↗</span>
                              )}
                            </span>
                            <span className="shrink-0 rounded-md bg-paper-edge/50 px-2 py-0.5 font-mono text-[10px] text-ink-soft uppercase tracking-wider">
                              {item.badge}
                            </span>
                          </div>
                          <p className="mt-2 font-mono text-xs leading-normal text-ink-soft">
                            {item.description}
                          </p>
                          <span className="mt-3 block font-mono text-[11px] text-vermillion/80 group-hover:text-vermillion group-hover:underline">
                            {item.href}
                          </span>
                        </a>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageLayout>
  )
}
