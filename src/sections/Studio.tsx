import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Reveal from '../components/Reveal'
import { splitReveal } from '../lib/motion'
import { useSiteData } from '../context/SiteDataContext'

export default function Studio() {
  const root = useRef<HTMLElement>(null)
  const { siteData } = useSiteData()
  const { studio } = siteData

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils
          .toArray<HTMLElement>(root.current!.querySelectorAll('[data-title], [data-copy] p'))
          .forEach((el) => splitReveal(el, { stagger: 0.055, from: 100 }))

        gsap.fromTo(
          '[data-ink-reveal]',
          { clipPath: 'inset(0% 0% 100% 0%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.4,
            ease: 'power2.inOut',
            scrollTrigger: { trigger: '[data-ink-reveal]', start: 'top 78%', once: true },
          },
        )

        gsap.to('[data-ink-frame]', {
          yPercent: -9,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.5 },
        })

        gsap.fromTo(
          '[data-ink-photo]',
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          },
        )
      })
    },
    { scope: root, dependencies: [studio] },
  )

  return (
    <section ref={root} id="studio" className="bg-paper-deep/60 px-6 py-28 sm:px-10 lg:px-16">
      <Reveal className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[0.9fr_1.1fr]">
        <div data-ink-frame className="relative">
          <div
            data-ink-reveal
            className="overflow-hidden rounded-sm shadow-[0_30px_60px_-25px_rgba(22,19,15,0.45)]"
          >
            <img
              data-ink-photo
              src={studio.photoUrl || '/mandala-art2.png'}
              alt={studio.photoAlt || 'A hand-drawn mandala in black ink with red centres, filling a sketchbook page, with beaded strands hanging from the lower rim.'}
              width={960}
              height={1280}
              loading="lazy"
              decoding="async"
              className="aspect-[3/4] w-full scale-[1.14] object-cover object-[52%_46%]"
            />
          </div>
          <p className="eyebrow mt-4">{studio.photoCaption || 'Sketchbook · ink on paper'}</p>
        </div>

        <div>
          <p data-reveal className="eyebrow">
            {studio.eyebrow || '04 — Studio'}
          </p>
          <h2 data-title className="display-lg mt-4 text-[clamp(2.25rem,5vw,3.75rem)]">
            {studio.title || 'The other thing I do with a fine tip'}
          </h2>

          <div data-copy className="mt-8 space-y-5 text-lg leading-relaxed text-ink-soft">
            {studio.paragraphs.map((para, i) => (
              <p key={i} className="text-pretty">
                {para}
              </p>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  )
}
