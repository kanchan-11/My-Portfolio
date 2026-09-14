import { useSiteData } from '../context/SiteDataContext'
import PageLayout from '../components/PageLayout'

export default function ContactPage() {
  const { siteData } = useSiteData()
  const { contact, profile, socialLinks } = siteData

  const email = contact.email || profile.email
  const phone = contact.phone || profile.phone

  return (
    <PageLayout>
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-28 sm:px-10 lg:px-16">
        <div className="border-b border-paper-edge/60 pb-8 mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3 py-0.5 font-mono text-xs text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
            {contact.eyebrow || '05 — Contact & Inquiries'}
          </div>
          <h1 className="display-xl mt-4 max-w-3xl text-[clamp(2.5rem,6vw,4.5rem)] font-normal text-pretty">
            {contact.headingPrefix || 'Open to backend and full-stack roles.'}{' '}
            <span className="italic text-vermillion">{contact.headingHighlight || 'Say hello.'}</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-soft">
            Whether you are discussing a new project, hiring for a backend engineering role, or just want to chat about cloud pipelines or mandala art.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-8">
            <div className="rounded-2xl border border-paper-edge bg-paper-deep/30 p-8 sm:p-10">
              <h2 className="font-mono text-xs uppercase tracking-widest text-vermillion">
                Direct Contact
              </h2>
              <div className="mt-6 flex flex-wrap gap-4">
                {email && (
                  <a href={`mailto:${email}`} className="btn btn-solid text-sm">
                    {email}
                  </a>
                )}
                {phone && (
                  <a href={`tel:${phone.replace(/\s/g, '')}`} className="btn btn-outline text-sm">
                    {phone}
                  </a>
                )}
              </div>
              <p className="mt-6 font-mono text-xs text-ink-faint">
                Based in {profile.location} · Available for local and remote opportunities.
              </p>
            </div>

            <div className="rounded-2xl border border-paper-edge bg-paper-deep/30 p-8">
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

          <div className="rounded-2xl border border-paper-edge bg-paper p-8 sm:p-10 shadow-sm">
            <h2 className="font-mono text-xs uppercase tracking-widest text-vermillion">
              Professional & Social Links
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Connect across professional and developer platforms:
            </p>

            <ul className="mt-6 divide-y divide-paper-edge">
              {socialLinks.map((link) => (
                <li key={link.id || link.label} className="py-4">
                  <a
                    href={link.href}
                    target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noreferrer"
                    className="group flex items-center justify-between font-mono text-sm tracking-wide text-ink transition-colors hover:text-vermillion"
                  >
                    <span>{link.label}</span>
                    <span className="text-ink-faint transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-vermillion">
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
                className="btn btn-outline w-full justify-center text-xs"
              >
                Download Official Résumé (PDF) ↓
              </a>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
