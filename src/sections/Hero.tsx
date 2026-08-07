import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Mandala from '../components/Mandala'
import { profile } from '../data'

/** Each word gets its own overflow-clipped row so it can slide up from behind the line. */
function Word({ children }: { children: string }) {
  return (
    // The clip box is what the word slides up from behind, so it also clips glyphs
    // that spill past their advance width — the descender on the italic `g`, the
    // lean on the italic `l`. Pad both edges, then pull the padding back out with a
    // matching negative margin so the line box is the size it always was.
    <span className="-mr-[0.16em] -mb-[0.22em] inline-block overflow-hidden pr-[0.16em] pb-[0.22em] align-bottom">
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
        // The hero is already on screen at load, so this one entrance is a timeline
        // rather than a ScrollTrigger — there is no scroll to drive it yet.
        //
        // Two rules keep the name from ever being stranded invisible:
        //
        // 1. Skip the entrance entirely if the page opened in a background tab.
        //    GSAP's ticker is requestAnimationFrame, which browsers throttle to a
        //    stop when the tab is hidden — the timeline freezes wherever it was and
        //    the words sit behind their clip box until the tab is looked at. An
        //    entrance nobody is present for is worth nothing, so don't run it.
        //
        // 2. from(), never set() + to(). from() applies its start state immediately
        //    (before paint, so nothing flashes) but treats the element's natural
        //    state as the destination — if the tween is ever killed or reverted,
        //    GSAP restores the visible text. set() is a one-way door: kill the tween
        //    that was meant to undo it and the words stay hidden forever.
        if (document.visibilityState !== 'visible') return

        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })

        intro
          .from('[data-hero-art]', { autoAlpha: 0, scale: 0.9, rotation: -20, duration: 1.5 })
          .from('[data-word]', { yPercent: 115, duration: 0.9, stagger: 0.07 }, 0.15)
          .from('[data-hero-fade]', { autoAlpha: 0, y: 16, duration: 0.7, stagger: 0.08 }, 0.5)

        // Everything after the entrance is scroll-driven. The two exits run on wrapper
        // elements the intro never touches, so the two systems never fight over the
        // same transform.
        const exit = {
          trigger: root.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        } as const

        gsap.to('[data-hero-copy]', {
          yPercent: -22,
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: exit,
        })

        gsap.to('[data-hero-orbit]', {
          yPercent: 14,
          scale: 1.18,
          ease: 'none',
          scrollTrigger: exit,
        })

        gsap.to('[data-hero-cue]', {
          autoAlpha: 0,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: '20% top', scrub: true },
        })

        return () => intro.kill()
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
        <div data-hero-copy>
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

        <div data-hero-orbit className="mx-auto -mt-6 w-full max-w-[29rem]">
          <div data-hero-art className="relative">
            <Mandala withChains interactive className="w-full" />
          </div>
        </div>
      </div>

      <a
        href="#work"
        data-hero-cue
        className="eyebrow absolute bottom-8 left-1/2 hidden -translate-x-1/2 items-center gap-2 lg:flex"
      >
        Scroll
        <span aria-hidden="true" className="block h-8 w-px bg-ink-faint" />
      </a>
    </section>
  )
}
