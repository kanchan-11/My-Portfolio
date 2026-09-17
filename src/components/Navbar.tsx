import { useEffect, useState } from 'react'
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
    <header className="fixed inset-x-0 top-0 z-40 border-b border-paper-edge/60 bg-paper/80 backdrop-blur-xl backdrop-saturate-150">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4 sm:px-10 lg:px-16">
        {/* Brand Logo */}
        <a href="/" className="display-lg text-base whitespace-nowrap">
          {header.brandFirst || 'Kanchan'}{' '}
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

        {/* Mobile Menu Button */}
        <div className="flex items-center gap-3 md:hidden">
          {header.showCta && (
            <a
              href={header.ctaHref || '/draw'}
              className="rounded-full border border-vermillion px-3 py-1 font-mono text-xs text-vermillion"
            >
              {header.ctaLabel || 'Draw'}
            </a>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg border border-paper-edge p-2 text-xs font-mono text-ink hover:text-vermillion"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-paper-edge bg-paper/95 px-6 py-4 shadow-lg backdrop-blur-md md:hidden">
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
