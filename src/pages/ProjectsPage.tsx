import { useSiteData } from '../context/SiteDataContext'
import PageLayout from '../components/PageLayout'

export default function ProjectsPage() {
  const { siteData } = useSiteData()
  const { projects } = siteData

  return (
    <PageLayout>
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-24 sm:px-10 lg:px-16">
        <div className="border-b border-paper-edge/60 pb-8 mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3 py-0.5 font-mono text-xs text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-vermillion" />
            Portfolio · {projects.length} Featured Architectures
          </div>
          <h1 className="display-xl mt-4 text-[clamp(2.5rem,6vw,4.5rem)] font-normal">
            Selected Projects
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-soft">
            Distributed systems, machine learning APIs, e-commerce lifecycles, and real-time WebSocket applications.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, idx) => (
            <article
              key={project.id || project.name}
              className="flex flex-col justify-between rounded-2xl border border-paper-edge bg-paper-deep/30 p-8 transition-all hover:border-vermillion/50 hover:bg-paper hover:shadow-lg"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4 mb-6">
                  <span className="display-lg text-4xl text-paper-edge">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="rounded-full border border-paper-edge/80 bg-paper px-2.5 py-0.5 font-mono text-xs text-ink-soft">
                    {project.year}
                  </span>
                </div>

                <h2 className="display-lg text-2xl text-ink">{project.name}</h2>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft text-pretty">
                  {project.blurb}
                </p>
              </div>

              <div className="mt-8 border-t border-paper-edge/60 pt-5">
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded bg-paper px-2 py-0.5 font-mono text-[0.68rem] text-ink-soft border border-paper-edge/60"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-ink hover:text-vermillion transition-colors"
                    >
                      GitHub ↗
                    </a>
                  )}
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-vermillion hover:underline"
                    >
                      Live Demo ↗
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-20 border-t border-paper-edge pt-12 text-center">
          <p className="font-mono text-xs uppercase tracking-wider text-ink-soft">
            Explore Next
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-4">
            <a href="#/skills" className="btn btn-solid text-xs">
              View Skills & Certifications →
            </a>
            <a href="#/studio" className="btn btn-outline text-xs">
              Visit Studio & Art →
            </a>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
