import { useSiteData } from '../context/SiteDataContext'

export default function Footer() {
  const { siteData } = useSiteData()
  const { footer, profile, navLinks } = siteData

  const copyrightText = (footer.copyright || '© {year} Kanchan Agarwal').replace(
    '{year}',
    new Date().getFullYear().toString(),
  )

  return (
    <footer className="border-t border-paper-edge bg-paper-deep/30 px-6 py-12 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-start justify-between gap-8 pb-8 border-b border-paper-edge/60">
          <div>
            <a href="/" className="display-lg text-lg">
              {siteData.header.brandFirst}{' '}
              <span className="italic text-vermillion">{siteData.header.brandLast}</span>
            </a>
            <p className="mt-2 font-mono text-xs text-ink-soft max-w-md">
              {profile.tagline}
            </p>
          </div>

          <div className="flex flex-wrap gap-6 font-mono text-xs uppercase tracking-wider text-ink-soft">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                className="transition-colors hover:text-vermillion"
              >
                {link.label}
              </a>
            ))}
            <a href="/draw" className="transition-colors text-vermillion hover:underline">
              Draw Studio
            </a>
            <a href="/sitemap" className="transition-colors hover:text-vermillion">
              Sitemap
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 font-mono text-xs tracking-wide text-ink-faint">
          <p>{copyrightText}</p>
          <div className="flex items-center gap-4">
            <p>{footer.location || profile.location}</p>
            <span aria-hidden="true">·</span>
            <a
              href="/sitemap"
              className="transition-colors duration-200 hover:text-vermillion"
              title="Site Map & Page Directory"
            >
              Sitemap
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/admin"
              className="transition-colors duration-200 hover:text-vermillion"
              title="Content Management System Admin Panel"
            >
              Admin CMS
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
