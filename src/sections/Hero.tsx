import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Mandala from '../components/Mandala'
import { profile } from '../data'

/** Each word gets its own overflow-clipped row so it can slide up from behind the line. */
function Word({ children }: { children: string }) {
  return (
    // The extra padding gives italic descenders (that Fraunces `g`) room inside the
    // clip box; the matching negative margin keeps the line box the size it was.
    <span className="-mb-[0.22em] inline-block overflow-hidden pb-[0.22em] align-bottom">
      <span data-word className="inline-block">
        {children}
      </span>
    </span>
  )
}

export default function Hero() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Set the start state inside the layout effect, before paint — no flash.
        gsap.set('[data-word]', { yPercent: 115 })
        gsap.set('[data-hero-fade]', { autoAlpha: 0, y: 16 })
        gsap.set('[data-hero-art]', { autoAlpha: 0, scale: 0.9, rotation: -20 })

        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } })

        tl.to('[data-hero-art]', { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.5 })
          .to('[data-word]', { yPercent: 0, duration: 0.9, stagger: 0.07 }, 0.15)
          .to('[data-hero-fade]', { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.5)

        return () => tl.kill()
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section
      ref={root}
      className="relative flex min-h-svh items-center px-6 pt-28 pb-20 sm:px-10 lg:px-16"
    >
      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <p data-hero-fade className="eyebrow mb-6">
            {profile.role} · {profile.location.split(',')[0]}
          </p>

          <h1 className="display-xl text-[clamp(3rem,10vw,6.5rem)] font-normal">
            <Word>Kanchan</Word>{' '}
            <span className="italic text-vermillion">
              <Word>Agarwal</Word>
            </span>
          </h1>

          <p
            data-hero-fade
            className="mt-8 max-w-lg text-lg leading-relaxed text-ink-soft text-pretty"
          >
            {profile.tagline}
          </p>

          <div data-hero-fade className="mt-10 flex flex-wrap gap-3">
            <a href="#work" className="btn btn-solid">
              See the work
            </a>
            <a href={profile.resume} download className="btn btn-outline">
              Download résumé
            </a>
          </div>
        </div>

        <div data-hero-art className="relative mx-auto -mt-6 w-full max-w-[29rem]">
          <Mandala withChains className="w-full" />
        </div>
      </div>

      <a
        href="#work"
        data-hero-fade
        className="eyebrow absolute bottom-8 left-1/2 hidden -translate-x-1/2 items-center gap-2 lg:flex"
      >
        Scroll
        <span aria-hidden="true" className="block h-8 w-px bg-ink-faint" />
      </a>
    </section>
  )
}
