import { useSiteData } from '../context/SiteDataContext'
import PageLayout from '../components/PageLayout'
import Mandala from '../components/Mandala'

export default function Home() {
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
  const featuredProjects = projects.slice(0, 2)

  return (
    <PageLayout>
      {/* 1. Hero Section */}
      <section className="relative flex min-h-[85vh] items-center px-6 pt-10 pb-20 sm:px-10 lg:px-16">
        <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3.5 py-1 font-mono text-xs text-ink-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-vermillion animate-pulse" />
              {profile.role} · {profile.location.split(',')[0]}
            </div>

            <h1 className="display-xl mt-6 text-[clamp(2.75rem,8vw,5.5rem)] font-normal tracking-tight">
              {firstName} <span className="italic text-vermillion">{lastName}</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft text-pretty">
              {profile.tagline}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#/work" className="btn btn-solid">
                Explore Career & Work
              </a>
              <a href="#/projects" className="btn btn-outline">
                View Projects
              </a>
              <a
                href={profile.resume}
                download
                className="font-mono text-xs text-ink-soft transition-colors hover:text-vermillion px-3 py-2"
              >
                Download Résumé ↓
              </a>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[28rem]">
            <Mandala withChains interactive className="w-full drop-shadow-xl" />
          </div>
        </div>
      </section>

      {/* 2. Core Capabilities Metrics Bar */}
      <section className="border-y border-paper-edge bg-paper-deep/40 px-6 py-12 sm:px-10 lg:px-16">
        <div className="mx-auto grid max-w-6xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-paper-edge/80 bg-paper p-5">
            <span className="font-mono text-xs text-vermillion">01 / ARCHITECTURE</span>
            <h3 className="mt-2 text-base font-semibold text-ink">Cloud-Native Services</h3>
            <p className="mt-1 text-xs text-ink-soft">
              Azure Logic Apps, Function Apps, and layered microservices moving data reliably.
            </p>
          </div>

          <div className="rounded-xl border border-paper-edge/80 bg-paper p-5">
            <span className="font-mono text-xs text-vermillion">02 / BACKEND</span>
            <h3 className="mt-2 text-base font-semibold text-ink">Java & Spring Boot</h3>
            <p className="mt-1 text-xs text-ink-soft">
              Robust REST APIs, JPA persistence, Spring Security, and .NET Core implementations.
            </p>
          </div>

          <div className="rounded-xl border border-paper-edge/80 bg-paper p-5">
            <span className="font-mono text-xs text-vermillion">03 / AUTOMATION</span>
            <h3 className="mt-2 text-base font-semibold text-ink">CI/CD & DevOps</h3>
            <p className="mt-1 text-xs text-ink-soft">
              Azure DevOps YAML build & test pipelines, Infrastructure-as-Code via Bicep.
            </p>
          </div>

          <div className="rounded-xl border border-paper-edge/80 bg-paper p-5">
            <span className="font-mono text-xs text-vermillion">04 / CREATIVE</span>
            <h3 className="mt-2 text-base font-semibold text-ink">Mandala Inking</h3>
            <p className="mt-1 text-xs text-ink-soft">
              Hundreds of patient, geometric ink strokes that mirror the precision of distributed systems.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Current Station / Work Spotlight */}
      {currentJob && (
        <section className="px-6 py-24 sm:px-10 lg:px-16">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <p className="font-mono text-xs tracking-wider text-vermillion uppercase">
                  Current Station
                </p>
                <h2 className="display-lg mt-2 text-3xl sm:text-4xl">Where the code runs today</h2>
              </div>
              <a
                href="#/work"
                className="font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:text-vermillion"
              >
                View Full Career Timeline ({experiences.length} roles) →
              </a>
            </div>

            <div className="rounded-2xl border border-paper-edge bg-paper-deep/30 p-8 sm:p-10 shadow-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <h3 className="display-lg text-2xl sm:text-3xl text-ink">{currentJob.company}</h3>
                  <p className="mt-1 text-sm font-medium text-vermillion">
                    {currentJob.role} · {currentJob.place}
                  </p>
                </div>
                <span className="rounded-full border border-paper-edge bg-paper px-3.5 py-1 font-mono text-xs text-ink-soft">
                  {currentJob.period}
                </span>
              </div>

              <ul className="mt-6 space-y-3 text-sm leading-relaxed text-ink-soft">
                {currentJob.points.slice(0, 3).map((point, idx) => (
                  <li key={idx} className="flex gap-3">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-vermillion" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-paper-edge/60 pt-6 flex items-center justify-between">
                <span className="font-mono text-xs text-ink-faint">
                  Technologies: Java, Spring Boot, Azure Logic Apps, CI/CD YAML, Bicep
                </span>
                <a href="#/work" className="btn btn-outline py-1.5 px-4 text-xs">
                  Detailed Experience →
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Featured Projects Preview */}
      <section className="bg-paper-deep/20 px-6 py-24 sm:px-10 lg:px-16 border-t border-paper-edge">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-xs tracking-wider text-vermillion uppercase">
                Selected Work
              </p>
              <h2 className="display-lg mt-2 text-3xl sm:text-4xl">Things built end to end</h2>
            </div>
            <a
              href="#/projects"
              className="font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:text-vermillion"
            >
              Explore All Projects ({projects.length}) →
            </a>
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            {featuredProjects.map((project, idx) => (
              <article
                key={project.id || project.name}
                className="flex flex-col justify-between rounded-2xl border border-paper-edge bg-paper p-8 shadow-sm transition-all hover:border-vermillion/40 hover:shadow-md"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4 mb-6">
                    <span className="display-lg text-4xl text-paper-edge">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-mono text-xs text-ink-faint">{project.year}</span>
                  </div>

                  <h3 className="display-lg text-2xl">{project.name}</h3>
                  <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                    {project.blurb}
                  </p>
                </div>

                <div className="mt-8 border-t border-paper-edge pt-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {project.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded bg-paper-deep px-2 py-0.5 font-mono text-[0.68rem] text-ink-soft"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <a
                    href="#/projects"
                    className="font-mono text-xs text-vermillion hover:underline"
                  >
                    Details →
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Core Stack / Skills Snapshot */}
      <section className="px-6 py-24 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-mono text-xs tracking-wider text-vermillion uppercase">
                Toolkit & Competencies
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
                className="rounded-xl border border-paper-edge bg-paper p-6"
              >
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-vermillion border-b border-paper-edge pb-2">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-1.5">
                  {group.items.slice(0, 5).map((item) => (
                    <li key={item} className="text-sm text-ink-soft flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-ink-faint" />
                      {item}
                    </li>
                  ))}
                  {group.items.length > 5 && (
                    <li className="font-mono text-xs text-ink-faint pt-1">
                      + {group.items.length - 5} more
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Studio & Artistry Philosophy Teaser */}
      <section className="bg-paper-deep/60 px-6 py-24 sm:px-10 lg:px-16 border-t border-paper-edge">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="relative">
            <div className="overflow-hidden rounded-sm shadow-xl">
              <img
                src={studio.photoUrl || '/mandala-art2.png'}
                alt={studio.photoAlt || 'Mandala artwork'}
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
            <p className="eyebrow mt-3 text-xs">{studio.photoCaption || 'Sketchbook · ink on paper'}</p>
          </div>

          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-vermillion">
              Creative Philosophy & Studio
            </p>
            <h2 className="display-lg mt-2 text-3xl sm:text-4xl">
              The other thing I do with a fine tip
            </h2>

            <p className="mt-6 text-base leading-relaxed text-ink-soft">
              {studio.paragraphs[0] ||
                'A mandala is thousands of small marks that have to agree with each other. No single stroke is interesting. Skip one and the ring is wrong four hours later, and you cannot undo ink.'}
            </p>

            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              {studio.paragraphs[1] ||
                'That is roughly the job description for backend work. Nobody opens an app to admire a service layer. They notice the one place the data went missing. So I build the same way I draw.'}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a href="#/studio" className="btn btn-solid text-xs">
                Read Studio Essay →
              </a>
              <a href="#/draw" className="btn btn-outline text-xs">
                Open Draw Studio Canvas ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Get In Touch Banner */}
      <section className="px-6 py-24 sm:px-10 lg:px-16 border-t border-paper-edge">
        <div className="mx-auto max-w-6xl rounded-2xl border border-paper-edge bg-paper p-8 sm:p-14 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-vermillion">
            Initiate Conversation
          </p>
          <h2 className="display-lg mt-3 text-3xl sm:text-5xl max-w-2xl mx-auto">
            Open to backend and full-stack engineering roles.{' '}
            <span className="italic text-vermillion">Say hello.</span>
          </h2>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <a href={`mailto:${profile.email}`} className="btn btn-solid">
              {profile.email}
            </a>
            <a href="#/contact" className="btn btn-outline">
              Contact Details & Socials →
            </a>
          </div>
        </div>
      </section>
    </PageLayout>
  )
}
