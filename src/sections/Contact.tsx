import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Reveal from '../components/Reveal'
import { splitReveal } from '../lib/motion'
import { profile, links } from '../data'

export default function Contact() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Two layers on the same headline, which only works because they own
        // different elements: the lines rise inside their masks (the split's own
        // divs), while the scrub below moves the <h2> those masks sit in.
        const title = splitReveal(root.current!.querySelectorAll('[data-title]'), {
          start: 'top 80%',
          stagger: 0.1,
        })

        // Last line of the page, so it arrives rather than merely appearing: the
        // headline settles into place across the run-in to the footer.
        gsap.fromTo(
          '[data-close]',
          { yPercent: 18, scale: 0.97 },
          {
            yPercent: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top bottom',
              end: 'center center',
              scrub: 0.6,
            },
          },
        )

        return () => title.revert()
      })

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="contact" className="px-6 py-32 sm:px-10 lg:px-16">
      <Reveal className="mx-auto max-w-6xl" stagger={0.07}>
        <p data-reveal className="eyebrow">
          05 — Contact
        </p>

        <h2
          data-close
          data-title
          // No text-balance: it re-flows the line breaks after SplitText has already
          // measured them, so the masks end up sized for lines that no longer exist.
          className="display-lg mt-6 max-w-3xl text-[clamp(2.5rem,7vw,5rem)]"
        >
          Open to backend and full-stack roles.{' '}
          <span className="italic text-vermillion">Say hello.</span>
        </h2>

        <div data-reveal className="mt-12 flex flex-wrap gap-3">
          <a href={`mailto:${profile.email}`} className="btn btn-solid">
            {profile.email}
          </a>
          <a href={`tel:${profile.phone.replace(/\s/g, '')}`} className="btn btn-outline">
            {profile.phone}
          </a>
        </div>

        <ul data-reveal className="mt-16 flex flex-wrap gap-x-8 gap-y-3">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target={link.href.startsWith('mailto:') ? undefined : '_blank'}
                rel="noreferrer"
                className="group inline-flex items-baseline gap-1.5 font-mono text-sm tracking-wide text-ink-soft transition-colors duration-200 hover:text-vermillion"
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className="inline-block transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                >
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
