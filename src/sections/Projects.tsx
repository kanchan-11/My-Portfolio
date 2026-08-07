import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import Reveal from '../components/Reveal'
import { projects } from '../data'

export default function Projects() {
  const root = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      // Tilt is decoration, so it only exists where there is a real pointer to
      // drive it. On touch a "hover" is a tap, and the card would stick tilted.
      mm.add(
        '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        () => {
          const cards = gsap.utils.toArray<HTMLElement>('[data-card]')

          const teardown = cards.map((card) => {
            const rotX = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3.out' })
            const rotY = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3.out' })
            const lift = gsap.quickTo(card, 'z', { duration: 0.5, ease: 'power3.out' })

            const onMove = (e: PointerEvent) => {
              const r = card.getBoundingClientRect()
              rotY(gsap.utils.mapRange(0, r.width, -7, 7, e.clientX - r.left))
              rotX(gsap.utils.mapRange(0, r.height, 6, -6, e.clientY - r.top))
              lift(30)
            }

            const onLeave = () => {
              rotX(0)
              rotY(0)
              lift(0)
            }

            card.addEventListener('pointermove', onMove)
            card.addEventListener('pointerleave', onLeave)

            return () => {
              card.removeEventListener('pointermove', onMove)
              card.removeEventListener('pointerleave', onLeave)
            }
          })

          return () => teardown.forEach((fn) => fn())
        },
      )

      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} id="projects" className="px-6 py-28 sm:px-10 lg:px-16">
      <Reveal className="mx-auto max-w-6xl" stagger={0.08}>
        <p data-reveal className="eyebrow">
          02 — Selected projects
        </p>
        <h2 data-reveal className="display-lg mt-4 text-[clamp(2.25rem,5vw,3.75rem)]">
          Things built end to end
        </h2>

        <div
          className="mt-16 grid gap-6 md:grid-cols-3"
          style={{ perspective: '1200px' }}
        >
          {projects.map((project) => (
            <article
              key={project.name}
              data-reveal
              data-card
              className="group flex flex-col rounded-2xl border border-paper-edge bg-paper-deep/50 p-7 backdrop-blur-sm"
              style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
            >
              <div className="mb-8" style={{ transform: 'translateZ(28px)' }}>
                <span className="font-mono text-xs tracking-wider text-ink-faint">
                  {project.year}
                </span>
                <h3 className="display-lg mt-3 text-2xl">{project.name}</h3>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft text-pretty">
                  {project.blurb}
                </p>
              </div>

              <ul className="mt-auto flex flex-wrap gap-x-3 gap-y-1.5 border-t border-paper-edge pt-6">
                {project.stack.map((tech) => (
                  <li key={tech} className="font-mono text-[0.7rem] tracking-wide text-ink-faint">
                    {tech}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
