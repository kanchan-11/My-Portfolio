import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Reveal from '../components/Reveal'
import Mandala from '../components/Mandala'
import { HEADER_OFFSET, splitReveal } from '../lib/motion'
import { useSiteData } from '../context/SiteDataContext'

const heading =
  'border-b border-paper-edge pb-3 font-mono text-xs tracking-[0.18em] text-vermillion uppercase'

export default function Skills() {
  const root = useRef<HTMLElement>(null)
  const { siteData } = useSiteData()
  const { skillGroups, certifications, education, profile } = siteData

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const title = splitReveal(root.current!.querySelectorAll('[data-title]'), {
          trigger: root.current,
        })

        const triggers: ScrollTrigger[] = []

        // Each group's rule is inked first, then its items come in underneath it —
        // one timeline per group so the order is stated once and the group's own
        // position on screen decides when it runs.
        gsap.utils.toArray<HTMLElement>('[data-group]').forEach((group) => {
          const h3 = group.querySelector('h3')
          const lis = group.querySelectorAll('li')

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: group,
              start: 'top 85%',
              once: true,
            },
          })

          if (h3) {
            tl.fromTo(
              h3,
              { autoAlpha: 0, y: 14 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.5,
                clearProps: 'transform,opacity,visibility',
              },
            )
          }

          if (lis.length > 0) {
            tl.fromTo(
              lis,
              { autoAlpha: 0, y: 12 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.5,
                stagger: 0.045,
                clearProps: 'transform,opacity,visibility',
              },
              '<0.12',
            )
          }

          if (tl.scrollTrigger) {
            triggers.push(tl.scrollTrigger)
          }
        })

        return () => {
          title.revert()
          triggers.forEach((st) => st.kill())
        }
      })

      // Pinning the intro column is a desktop idea: on a phone the two columns are
      // one, and there is nothing for it to stay beside.
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const rail = root.current!.querySelector<HTMLElement>('[data-rail]')!
        const list = root.current!.querySelector<HTMLElement>('[data-list]')!

        // ScrollTrigger's pin rather than `position: sticky`, so the column is held
        // by the same scroll pipeline as everything else — under ScrollSmoother a
        // sticky element sits inside a transformed ancestor and drifts against the
        // eased content it is meant to stay level with.
        //
        // pinSpacing: false because the grid row already reserves the column's width;
        // adding spacer height would push the list down by the pin distance.
        ScrollTrigger.create({
          trigger: rail,
          start: `top ${HEADER_OFFSET + 24}px`,
          endTrigger: list,
          end: 'bottom bottom',
          pin: rail,
          pinType: 'transform',
          pinSpacing: false,
          invalidateOnRefresh: true,
        })
      })
    },
    { scope: root, dependencies: [skillGroups, certifications, education] },
  )

  return (
    <section ref={root} id="skills" className="relative overflow-clip px-6 py-28 sm:px-10 lg:px-16">
      {/* The same mandala dropped to a watermark. data-speed is a ScrollSmoother
          effect: it moves the element at 0.8× page speed with no tween of its own,
          which at this opacity reads as texture rather than motion. */}
      <div
        data-speed="0.8"
        className="pointer-events-none absolute -right-48 -bottom-40 w-[34rem] opacity-[0.06]"
      >
        <Mandala className="w-full" />
      </div>

      <Reveal className="relative mx-auto grid max-w-6xl gap-x-16 gap-y-12 lg:grid-cols-[18rem_1fr]">
        <div data-rail className="lg:self-start">
          <p data-reveal className="eyebrow">
            03 — Toolkit
          </p>
          <h2 data-title className="display-lg mt-4 text-[clamp(2.25rem,5vw,3.25rem)]">
            What I reach for
          </h2>
          <p data-reveal className="mt-6 text-ink-soft text-pretty">
            {profile.intro ? profile.intro.split('.')[0] + '.' : 'Java and Spring Boot are home. Azure is where most of it ends up running.'}
          </p>
        </div>

        <div data-list>
          <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
            {skillGroups.map((group) => (
              <div key={group.id || group.title} data-group>
                <h3 className={heading}>{group.title}</h3>
                <ul className="mt-5 space-y-2">
                  {group.items.map((item) => (
                    <li key={item} className="text-[0.9375rem] text-ink-soft">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div data-group className="mt-20">
            <h3 className={heading}>Certifications</h3>
            <ul className="mt-5 space-y-3">
              {certifications.map((cert) => (
                <li key={cert.id || cert.name} className="flex justify-between gap-6 text-[0.9375rem]">
                  <span className="text-ink-soft text-pretty">{cert.name}</span>
                  <span className="shrink-0 font-mono text-xs text-ink-faint">
                    {cert.issuer} {cert.year}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div data-group className="mt-16">
            <h3 className={heading}>Education</h3>
            <ul className="mt-5 space-y-5">
              {education.map((entry) => (
                <li key={entry.id || entry.school}>
                  <p className="text-[0.9375rem] font-medium text-pretty">{entry.detail}</p>
                  <p className="mt-1 text-sm text-ink-soft text-pretty">{entry.school}</p>
                  <p className="mt-1 font-mono text-xs text-ink-faint">
                    {entry.period} · {entry.score}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
