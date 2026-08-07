import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Reveal from '../components/Reveal'
import { splitReveal } from '../lib/motion'

export default function Studio() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Split per paragraph, not once across all of them: one SplitText over the
        // whole column would stagger every line in the section off the first
        // paragraph's trigger, so the last one would have finished before it was read.
        const splits = gsap.utils
          .toArray<HTMLElement>(root.current!.querySelectorAll('[data-title], [data-copy] p'))
          .map((el) => splitReveal(el, { stagger: 0.055, from: 100 }))

        // The drawing uncovers itself top to bottom, the direction it was inked.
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

        // Photo drifts against the copy beside it, and the image inside drifts against
        // its own frame — two speeds, so the crop feels like a window onto the page.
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

        return () => splits.forEach((split) => split.revert())
      })

      return () => mm.revert()
    },
    { scope: root },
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
              src="/mandala-art.jpeg"
              alt="A hand-drawn mandala in black ink with red centres, filling a sketchbook page, with beaded strands hanging from the lower rim."
              width={960}
              height={1280}
              loading="lazy"
              decoding="async"
              // Scaled up a touch so the crop drops the bedsheet at the photo's edges.
              className="aspect-[3/4] w-full scale-[1.14] object-cover object-[52%_46%]"
            />
          </div>
          <p className="eyebrow mt-4">Sketchbook · ink on paper</p>
        </div>

        <div>
          <p data-reveal className="eyebrow">
            04 — Studio
          </p>
          <h2 data-title className="display-lg mt-4 text-[clamp(2.25rem,5vw,3.75rem)]">
            The other thing I do with a fine tip
          </h2>

          <div data-copy className="mt-8 space-y-5 text-lg leading-relaxed text-ink-soft">
            <p className="text-pretty">
              A mandala is thousands of small marks that have to agree with each other. No
              single stroke is interesting. Skip one and the ring is wrong four hours later,
              and you cannot undo ink.
            </p>
            <p className="text-pretty">
              That is roughly the job description for backend work. Nobody opens an app to
              admire a service layer. They notice the one place the data went missing. So I
              build the same way I draw — outside in, one ring finished before the next is
              started, patient about the parts that will never be looked at.
            </p>
            <p className="text-pretty">
              Two years in, that has meant Spring Boot services, Azure Logic App workflows and
              YAML pipelines I have opinions about — and a sketchbook that keeps filling up
              anyway.
            </p>
          </div>

          {/* The one link on the page that goes somewhere else: the same symmetry the
              cursor hints at, given a whole canvas and a download button. */}
          <div
            data-reveal
            className="mt-10 rounded-lg border border-paper-edge bg-paper/70 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6"
          >
            <div>
              <p className="eyebrow">Try it — Mandala studio</p>
              <p className="mt-2 text-ink-soft text-pretty">
                Draw one wedge; the symmetry draws the rest. Set the fold count, pick a
                nib, then take the PNG home.
              </p>
            </div>
            <a href="#/draw" className="btn btn-solid mt-5 shrink-0 sm:mt-0">
              Open the studio
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
