import { useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

/*
  One scroll-entrance for the whole site, so every section arrives with the same
  timing and nothing needs to reinvent it. Mark the pieces that should stagger in
  with `data-reveal`; anything else in the subtree is left alone.

  Under prefers-reduced-motion nothing runs at all — the CSS in index.css already
  leaves `[data-reveal]` fully visible, so the content is simply there.
*/

type Props = {
  children: ReactNode
  className?: string
  /** Seconds between each revealed child. Kept short; long staggers read as lag. */
  stagger?: number
}

export default function Reveal({ children, className, stagger = 0.06 }: Props) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]')
        if (!targets.length) return

        gsap.fromTo(
          targets,
          { autoAlpha: 0, y: 22 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
            stagger,
            scrollTrigger: {
              trigger: root.current,
              start: 'top 82%',
              once: true,
            },
          },
        )
      })

      return () => mm.revert()
    },
    { scope: root, dependencies: [stagger] },
  )

  return (
    <div ref={root} className={className}>
      {children}
    </div>
  )
}
