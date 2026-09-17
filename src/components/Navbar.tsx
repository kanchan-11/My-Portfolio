import { useEffect, useState, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { useSiteData } from '../context/SiteDataContext'

export default function Navbar() {
  const { siteData } = useSiteData()
  const { header, navLinks } = siteData
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== 'undefined'
      ? (window.location.hash.startsWith('#/')
          ? window.location.hash.slice(1).split('?')[0]
          : window.location.pathname)
      : '/'
  )
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)

  // GSAP Header Scroll-in & Reading Progress Animations
  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Interactive reading progress hairline across all pages
        gsap.fromTo(
          '[data-header-progress]',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              start: 0,
              end: 'max',
              scrub: 0.3,
            },
          },
        )

        // 2. Condense navigation bar padding gently past 80px scroll
        if (navRef.current) {
          gsap.to(navRef.current, {
            paddingTop: 10,
            paddingBottom: 10,
            duration: 0.3,
            ease: 'ink',
            scrollTrigger: {
              start: 80,
              end: 'max',
              toggleActions: 'play none none reverse',
            },
          })
        }
      })
    },
    { scope: headerRef },
  )

  useEffect(() => {
    const handleLocationChange = () => {
      const p = window.location.hash.startsWith('#/')
        ? window.location.hash.slice(1).split('?')[0]
        : window.location.pathname
      setCurrentPath(p || '/')
      setMobileMenuOpen(false)
    }

    window.addEventListener('hashchange', handleLocationChange)
    window.addEventListener('popstate', handleLocationChange)
    return () => {
      window.removeEventListener('hashchange', handleLocationChange)
      window.removeEventListener('popstate', handleLocationChange)
    }
  }, [])

  const normalize = (p: string) => {
    if (!p || p === '/' || p === '#/' || p === '#') return '/'
    return p.replace(/^#/, '').split('?')[0].replace(/\/$/, '') || '/'
  }

  const activeNorm = normalize(currentPath)

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-40 w-full max-w-full overflow-x-clip border-b border-paper-edge/60 bg-paper/85 backdrop-blur-xl backdrop-saturate-150"
    >
      {/* GSAP Scroll-linked reading progress indicator */}
      <div
        data-header-progress
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] origin-left scale-x-0 bg-vermillion z-50"
      />

      <nav
        ref={navRef}
        className="mx-auto flex max-w-6xl w-full min-w-0 items-center justify-between gap-3 sm:gap-6 px-4 py-3.5 sm:px-10 sm:py-4 lg:px-16"
      >
        {/* Brand Logo with responsive text clipping prevention */}
        <a
          href="/"
          className="display-lg text-sm sm:text-base whitespace-nowrap min-w-0 shrink flex items-baseline gap-1.5 transition-colors hover:text-vermillion"
        >
          <span>{header.brandFirst || 'Kanchan'}</span>
          <span className="hidden italic text-vermillion sm:inline">
            {header.brandLast === 'Agarwal' ? 'Agrawal' : (header.brandLast || 'Agrawal')}
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <ul className="hidden md:flex min-w-0 items-center gap-6 font-mono text-xs tracking-wider [scrollbar-width:none] uppercase">
          {header.showCta && (
            <li>
              <a
                href={header.ctaHref || '/draw'}
                className="whitespace-nowrap rounded-full border border-vermillion px-3.5 py-1 text-vermillion transition-colors duration-200 hover:bg-vermillion hover:text-paper"
              >
                {header.ctaLabel || 'Draw'}
              </a>
            </li>
          )}

          {navLinks.map((link) => {
            const linkNorm = normalize(link.href)
            const isActive = activeNorm === linkNorm
            return (
              <li key={link.id}>
                <a
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap transition-colors duration-200 hover:text-vermillion ${
                    isActive ? 'text-vermillion font-bold' : 'text-ink-soft'
                  }`}
                >
                  {link.label}
                </a>
              </li>
            )
          })}
        </ul>

        {/* Mobile Menu Action Cluster */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3 md:hidden">
          {header.showCta && (
            <a
              href={header.ctaHref || '/draw'}
              className="rounded-full border border-vermillion px-2.5 py-0.5 font-mono text-[11px] text-vermillion whitespace-nowrap sm:px-3 sm:py-1 sm:text-xs hover:bg-vermillion hover:text-paper transition-colors"
            >
              {header.ctaLabel || 'Draw'}
            </a>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg border border-paper-edge p-1.5 font-mono text-xs text-ink hover:text-vermillion sm:p-2 cursor-pointer transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu with guaranteed horizontal bounds */}
      {mobileMenuOpen && (
        <div className="w-full max-w-full overflow-x-hidden border-t border-paper-edge bg-paper/95 px-6 py-4 shadow-lg backdrop-blur-md md:hidden">
          <ul className="space-y-3 font-mono text-xs uppercase tracking-wider">
            {navLinks.map((link) => {
              const linkNorm = normalize(link.href)
              const isActive = activeNorm === linkNorm
              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className={`block py-1 transition-colors hover:text-vermillion ${
                      isActive ? 'text-vermillion font-bold' : 'text-ink-soft'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </header>
  )
}
