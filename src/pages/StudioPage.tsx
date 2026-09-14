import { useSiteData } from '../context/SiteDataContext'
import PageLayout from '../components/PageLayout'

export default function StudioPage() {
  const { siteData } = useSiteData()
  const { studio } = siteData

  return (
    <PageLayout>
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-24 sm:px-10 lg:px-16">
        <div className="border-b border-paper-edge/60 pb-8 mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-paper-edge bg-paper-deep/60 px-3 py-0.5 font-mono text-xs text-ink-soft">
            <span className="h-1.5 w-1.5 rounded-full bg-vermillion" />
            Fine-tip Ink & Symmetry
          </div>
          <h1 className="display-xl mt-4 text-[clamp(2.5rem,6vw,4.5rem)] font-normal">
            {studio.title || 'The other thing I do with a fine tip'}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-ink-soft">
            Why drawing thousands of patient ink strokes informs the mindset behind building mission-critical backend systems.
          </p>
        </div>

        <div className="grid items-start gap-16 lg:grid-cols-[1fr_1.1fr]">
          <div className="relative">
            <div className="overflow-hidden rounded-xl border border-paper-edge bg-paper-deep shadow-2xl">
              <img
                src={studio.photoUrl || '/mandala-art2.png'}
                alt={studio.photoAlt || 'Hand-drawn mandala artwork in sketchbook'}
                className="w-full object-cover"
              />
            </div>
            <p className="mt-4 font-mono text-xs text-ink-soft text-center">
              {studio.photoCaption || 'Sketchbook · ink on paper'}
            </p>
          </div>

          <div className="space-y-6 text-lg leading-relaxed text-ink-soft">
            {studio.paragraphs.map((para, i) => (
              <p key={i} className="text-pretty">
                {para}
              </p>
            ))}

            <div className="mt-10 rounded-2xl border border-paper-edge bg-paper-deep/40 p-8">
              <h3 className="display-lg text-2xl text-ink">Try the Interactive Drawing Studio</h3>
              <p className="mt-2 text-sm text-ink-soft">
                Experience symmetrical mandala creation directly in your browser on an infinite vector ink canvas.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                <a href="#/draw" className="btn btn-solid text-xs">
                  Launch Draw Studio Canvas ↗
                </a>
                <a href="#/contact" className="btn btn-outline text-xs">
                  Say Hello →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
