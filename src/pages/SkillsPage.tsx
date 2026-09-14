import PageLayout from '../components/PageLayout'
import Skills from '../sections/Skills'

export default function SkillsPage() {
  return (
    <PageLayout>
      <div className="mx-auto max-w-6xl px-6 pt-12 sm:px-10 lg:px-16">
        <div className="border-b border-paper-edge/60 pb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3 py-0.5 font-mono text-xs text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-vermillion" />
            Capabilities & Qualifications
          </div>
          <h1 className="display-xl mt-4 text-[clamp(2.5rem,6vw,4.5rem)] font-normal">
            Toolkit & Education
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-soft">
            Core programming languages, frameworks, cloud engineering stacks, professional certifications, and academics.
          </p>
        </div>
      </div>

      <Skills />

      <div className="border-t border-paper-edge bg-paper-deep/20 px-6 py-16 sm:px-10 lg:px-16 text-center">
        <div className="mx-auto max-w-3xl">
          <h3 className="display-lg text-2xl">Looking for creative work?</h3>
          <p className="mt-2 text-sm text-ink-soft">
            Explore the intersection of geometric ink art and backend engineering in the Studio.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <a href="#/studio" className="btn btn-solid text-xs">
              Explore Studio & Art →
            </a>
            <a href="#/contact" className="btn btn-outline text-xs">
              Get in Touch
            </a>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
