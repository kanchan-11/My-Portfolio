import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { SplitText } from 'gsap/SplitText'
import Mandala from '../components/Mandala'
import { useSiteData } from '../context/SiteDataContext'

export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const { siteData } = useSiteData()
  const { profile, header } = siteData

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // The hero is already on screen at load, so the entrance is a timeline rather
        // than a ScrollTrigger — there is no scroll to drive it yet.
        const visible = document.visibilityState === 'visible'

        const fades = gsap.utils.toArray<HTMLElement>(
          root.current!.querySelectorAll('[data-hero-fade]'),
        )

        const split = SplitText.create('[data-hero-title]', {
          type: 'lines,words',
          mask: 'lines',
          linesClass: 'split-line',
          aria: 'auto',
          autoSplit: true,
          onSplit: (self) => {
            if (!visible) return

            return gsap
              .timeline()
              .from(self.words, { yPercent: 115, duration: 0.9, stagger: 0.07 })
              .from(fades, { autoAlpha: 0, y: 16, duration: 0.7, stagger: 0.08 }, 0.35)
          },
        })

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

        return () => split.revert()
      })
    },
    { scope: root, dependencies: [profile.name, profile.role, profile.tagline, header.brandFirst, header.brandLast] },
  )

  const nameParts = (profile.name || '').trim().split(/\s+/)
  const firstName =
    nameParts.length > 1
      ? nameParts.slice(0, -1).join(' ')
      : nameParts[0] || header.brandFirst || ''
  const lastName =
    nameParts.length > 1
      ? nameParts[nameParts.length - 1]
      : header.brandLast || ''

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

          <h1 data-hero-title className="display-xl text-[clamp(3rem,10vw,6.5rem)] font-normal">
            {firstName} <span className="italic text-vermillion">{lastName}</span>
          </h1>

          <p
            data-hero-fade
            className="mt-8 max-w-lg text-lg leading-relaxed text-ink-soft text-pretty"
          >
            {profile.tagline}
          </p>

          <div data-hero-fade className="mt-10 flex flex-wrap gap-3">
            <a href={profile.heroCta1Href || '#work'} className="btn btn-solid">
              {profile.heroCta1Label || 'See the work'}
            </a>
            <a href={profile.heroCta2Href || profile.resume} download className="btn btn-outline">
              {profile.heroCta2Label || 'Download résumé'}
            </a>
          </div>
        </div>

        <div data-hero-orbit className="mx-auto -mt-6 w-full max-w-[29rem]">
          {/* The mandala owns its own entrance — see Mandala.tsx. Nothing here
              animates it, so there is one owner of that transform. */}
          <Mandala withChains interactive className="w-full" />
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
