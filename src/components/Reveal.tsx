import { useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

/*
  One scroll-entrance for the whole site, so every section arrives with the same
  timing and nothing needs to reinvent it. Mark the pieces that should come in with
  `data-reveal`; anything else in the subtree is left alone.

  Uses ScrollTrigger.batch rather than one trigger on the wrapper: each element gets
  its own trigger and fires when it personally reaches the viewport, but neighbours
  that cross within the same frame are collected and staggered together. A long
  section therefore reveals as you read down it instead of dumping everything the
  moment its top edge appears.

  Under prefers-reduced-motion nothing runs at all — the CSS in index.css already
  leaves `[data-reveal]` fully visible, so the content is simply there.
*/

type Props = {
  children: ReactNode
  className?: string
  /** Seconds between neighbours that enter together. Long staggers read as lag. */
  stagger?: number
}

export default function Reveal({ children, className, stagger = 0.08 }: Props) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const targets = gsap.utils.toArray<HTMLElement>('[data-reveal]')
        if (!targets.length) return

        gsap.set(targets, { autoAlpha: 0, y: 24 })

        ScrollTrigger.batch(targets, {
          start: 'top 88%',
          once: true,
          batchMax: 6,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.7,
              ease: 'power3.out',
              stagger,
              overwrite: true,
            }),
        })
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
