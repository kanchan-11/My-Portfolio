import PageLayout from '../components/PageLayout'
import Work from '../sections/Work'

export default function WorkPage() {
  return (
    <PageLayout>
      <div className="mx-auto max-w-6xl px-6 pt-12 sm:px-10 lg:px-16">
        <div className="border-b border-paper-edge/60 pb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3 py-0.5 font-mono text-xs text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-vermillion" />
            Career History · 2+ Years Shipping Code
          </div>
          <h1 className="display-xl mt-4 text-[clamp(2.5rem,6vw,4.5rem)] font-normal">
            Work Experience
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-soft">
            From Spring Boot microservices to Azure Logic Apps and enterprise CI/CD YAML pipelines.
          </p>
        </div>
      </div>

      <Work />

      <div className="border-t border-paper-edge bg-paper-deep/20 px-6 py-16 sm:px-10 lg:px-16 text-center">
        <div className="mx-auto max-w-3xl">
          <h3 className="display-lg text-2xl">Want to see what was built?</h3>
          <p className="mt-2 text-sm text-ink-soft">
            Check out the selected projects and architecture case studies.
          </p>
          <div className="mt-6 flex justify-center gap-4 sm:gap-5">
            <a href="/projects" className="btn btn-solid text-xs">
              View Projects Portfolio →
            </a>
            <a href="/contact" className="btn btn-outline text-xs">
              Get in Touch
            </a>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
