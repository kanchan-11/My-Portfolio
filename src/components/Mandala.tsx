import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

/*
  The mandala is drawn the way Kanchan draws them: one band of repeated marks at a
  time, from the outside in — dot rows, sunburst rays, scallops, teardrops, paisley
  curls, lotus petals, then the red eye at the centre.

  Each band is its own <svg> sitting on its own Z plane inside a `preserve-3d` stage,
  so the whole thing has real depth: tilt it and the bands separate and parallax
  against each other instead of sliding as one flat image.

  Every band's rotation is scrubbed to page scroll, so the mandala slowly unwinds as
  you read — inner bands turning against outer ones, which is what makes a flat
  radial drawing read as a solid object.

  No WebGL. CSS 3D transforms are genuinely 3D here, and ink linework reads better as
  crisp SVG than as a rasterised texture on a quad.
*/

const TAU = Math.PI * 2
const rad = (deg: number) => (deg * TAU) / 360

/** Evenly spaced angles, in degrees, for `count` marks around a band. */
const spokes = (count: number, offset = 0) =>
  Array.from({ length: count }, (_, i) => offset + (i * 360) / count)

/** A tapered sunburst ray standing on radius `r`, tip pointing outward. */
const ray = (r: number, len: number, w: number) =>
  `M${-w} ${-r} L0 ${-(r + len)} L${w} ${-r} Z`

/** A symmetric leaf on radius `r`, tip pointing outward. */
const petal = (r: number, len: number, w: number) => {
  const tip = r + len
  return `M0 ${-r} C${w} ${-r - len * 0.3} ${w} ${-tip + len * 0.2} 0 ${-tip} C${-w} ${-tip + len * 0.2} ${-w} ${-r - len * 0.3} 0 ${-r} Z`
}

/** A teardrop bead: round at the outside, drawn to a point at the inside. */
const drop = (r: number, len: number, w: number) => {
  const tip = r + len
  return `M0 ${-r} C${w} ${-r - len * 0.15} ${w} ${-tip} 0 ${-tip} C${-w} ${-tip} ${-w} ${-r - len * 0.15} 0 ${-r} Z`
}

/** One outward bulge of a scalloped edge, spanning ±`half` degrees on radius `r`. */
const scallop = (r: number, depth: number, half: number) => {
  const a = rad(half)
  const x = Math.sin(a) * r
  const y = -Math.cos(a) * r
  return `M${-x} ${y} Q0 ${-(r + depth)} ${x} ${y}`
}

/** The little inward curl that fills the gaps between petals in her drawings. */
const curl = (r: number, s: number) =>
  `M0 ${-r} c${s * 0.9} ${-s * 0.5} ${s * 1.5} ${-s * 1.7} ${s * 0.5} ${-s * 2.2} c${-s * 0.8} ${-s * 0.4} ${-s * 1.4} ${s * 0.4} ${-s * 0.8} ${s} c${s * 0.4} ${s * 0.4} ${s} 0 ${s * 0.7} ${-s * 0.4}`

type Band = {
  /** How far the band floats toward the viewer, in px. */
  depth: number
  /** Degrees this band turns across the full page scroll. Sign sets the direction. */
  turn: number
  art: React.ReactNode
}

const bands: Band[] = [
  {
    depth: -92,
    turn: 55,
    art: (
      <g>
        <circle r={192} className="fill-none stroke-ink/25" strokeWidth={0.6} />
        <circle r={186} className="fill-none stroke-ink/20" strokeWidth={0.6} />
        {spokes(80).map((a) => (
          <circle key={a} r={1.5} cy={-189} className="fill-ink/45" transform={`rotate(${a})`} />
        ))}
        {spokes(40, 2.25).map((a) => (
          <line
            key={a}
            y1={-186}
            y2={-179}
            className="stroke-ink/35"
            strokeWidth={0.8}
            transform={`rotate(${a})`}
          />
        ))}
      </g>
    ),
  },
  {
    depth: -76,
    turn: -85,
    art: (
      <g>
        {spokes(48).map((a) => (
          <path key={a} d={ray(152, 24, 3.4)} className="fill-ink/75" transform={`rotate(${a})`} />
        ))}
        {spokes(48, 3.75).map((a) => (
          <path key={a} d={ray(152, 14, 1.8)} className="fill-ink/40" transform={`rotate(${a})`} />
        ))}
        <circle r={152} className="fill-none stroke-ink/50" strokeWidth={1} />
      </g>
    ),
  },
  {
    depth: -58,
    turn: 120,
    art: (
      <g>
        {spokes(36).map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d={scallop(138, 13, 5)} className="fill-none stroke-ink" strokeWidth={1} />
            <circle r={2.2} cy={-145} className="fill-ink/70" />
          </g>
        ))}
        <circle r={138} className="fill-none stroke-ink/45" strokeWidth={0.9} />
        <circle r={133} className="fill-none stroke-ink/25" strokeWidth={0.6} />
      </g>
    ),
  },
  {
    depth: -38,
    turn: -160,
    art: (
      <g>
        {spokes(28).map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d={drop(108, 22, 7.5)} className="fill-ink/85" />
            <circle r={2} cy={-124} className="fill-paper" />
          </g>
        ))}
        {spokes(28, 6.43).map((a) => (
          <circle key={a} r={1.8} cy={-118} className="fill-ink/55" transform={`rotate(${a})`} />
        ))}
        <circle r={106} className="fill-none stroke-ink/40" strokeWidth={0.9} />
      </g>
    ),
  },
  {
    depth: -16,
    turn: 200,
    art: (
      <g>
        {spokes(22).map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d={petal(74, 30, 12)} className="fill-paper stroke-ink" strokeWidth={1.1} />
            <path d={petal(80, 17, 5)} className="fill-ink/70" />
          </g>
        ))}
        <circle r={74} className="fill-none stroke-ink/45" strokeWidth={1} />
      </g>
    ),
  },
  {
    depth: 8,
    turn: -250,
    art: (
      <g>
        {spokes(18, 10).map((a) => (
          <path
            key={a}
            d={curl(62, 7)}
            className="fill-none stroke-ink/75"
            strokeWidth={1.1}
            strokeLinecap="round"
            transform={`rotate(${a})`}
          />
        ))}
        <circle r={60} className="fill-none stroke-ink/35" strokeWidth={0.8} />
      </g>
    ),
  },
  {
    depth: 34,
    turn: 300,
    art: (
      <g>
        {spokes(14).map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d={petal(30, 28, 10)} className="fill-ink/90" />
            <circle r={1.8} cy={-46} className="fill-paper" />
          </g>
        ))}
        <circle r={30} className="fill-paper stroke-ink" strokeWidth={1.3} />
      </g>
    ),
  },
  {
    depth: 62,
    turn: -180,
    art: (
      <g>
        {spokes(20).map((a) => (
          <path key={a} d={ray(19, 9, 2.2)} className="fill-ink/70" transform={`rotate(${a})`} />
        ))}
        <circle r={19} className="fill-none stroke-ink/50" strokeWidth={0.8} />
      </g>
    ),
  },
  {
    depth: 88,
    turn: 90,
    art: (
      <g>
        {spokes(10).map((a) => (
          <circle key={a} r={1.6} cy={-14} className="fill-paper/80" transform={`rotate(${a})`} />
        ))}
        <circle r={11} className="fill-vermillion" />
        <circle r={11} className="fill-none stroke-ink" strokeWidth={1.1} />
      </g>
    ),
  },
]

/** Beaded strands, on a plane of their own so they hang still while the bands turn. */
const strands = [-62, -46, -30, -15, 0, 15, 30, 46, 62].map((a, i) => {
  const t = rad(180 + a)
  return {
    x: Math.sin(t) * 176,
    y: -Math.cos(t) * 176,
    beads: 4 + ((i * 5) % 5),
  }
})

type Props = {
  className?: string
  /** Hangs the beaded strands from the lower rim, like the sketchbook page. */
  withChains?: boolean
  /** Follows the pointer with a damped tilt. Off for background watermarks. */
  interactive?: boolean
}

export default function Mandala({ className = '', withChains = false, interactive = false }: Props) {
  const root = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Rotation is scrubbed to the whole page, not looped on a timer — the drawing
        // only moves while the reader does, and each band moves by a different amount.
        // Expressed as raw scroll positions (0 → max) rather than a trigger element,
        // because with ScrollSmoother the document's own box is no longer where the
        // browser thinks it is.
        gsap.utils.toArray<HTMLElement>('[data-band]').forEach((band) => {
          gsap.to(band, {
            rotation: Number(band.dataset.turn),
            ease: 'none',
            scrollTrigger: { start: 0, end: 'max', scrub: 0.8 },
          })
        })

        // The hero copy is inked one band at a time from the outside in, the order
        // she draws them. DrawSVG runs each ring's stroke out from its own midpoint,
        // so a circle closes rather than appearing.
        //
        // Skipped in a background tab for the same reason as the hero headline: the
        // rAF ticker stalls while hidden and a from() left mid-flight is a mandala
        // stuck at 60% opacity.
        if (interactive && document.visibilityState === 'visible') {
          gsap
            .timeline()
            .from('[data-band]', {
              autoAlpha: 0,
              scale: 0.72,
              transformOrigin: '50% 50%',
              duration: 1.2,
              stagger: 0.07,
            })
            .from(
              '[data-band] .fill-none',
              { drawSVG: '50% 50%', duration: 1.1, stagger: 0.02, ease: 'power2.inOut' },
              0.15,
            )
        }

        if (!interactive) return

        // Damped follow rather than 1:1 tracking — quickTo re-targets from the live
        // on-screen value, so flicking the pointer around never produces a jump.
        const tiltX = gsap.quickTo(stage.current, 'rotationX', { duration: 0.9, ease: 'power3.out' })
        const tiltY = gsap.quickTo(stage.current, 'rotationY', { duration: 0.9, ease: 'power3.out' })

        const onMove = (e: PointerEvent) => {
          const nx = gsap.utils.mapRange(0, window.innerWidth, -1, 1, e.clientX)
          const ny = gsap.utils.mapRange(0, window.innerHeight, -1, 1, e.clientY)
          tiltY(gsap.utils.clamp(-1, 1, nx) * 16)
          tiltX(gsap.utils.clamp(-1, 1, ny) * -13)
        }

        window.addEventListener('pointermove', onMove, { passive: true })
        return () => window.removeEventListener('pointermove', onMove)
      })

      return () => mm.revert()
    },
    { scope: root, dependencies: [interactive] },
  )

  return (
    <div
      ref={root}
      className={`relative aspect-square ${className}`}
      style={{ perspective: '1100px' }}
      aria-hidden="true"
    >
      <div
        ref={stage}
        className="absolute inset-0"
        style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}
      >
        {bands.map((band, i) => (
          <div
            key={i}
            className="absolute inset-0"
            style={{ transform: `translateZ(${band.depth}px)`, transformStyle: 'preserve-3d' }}
          >
            <svg
              data-band
              data-turn={band.turn}
              viewBox="-200 -200 400 400"
              className="h-full w-full overflow-visible"
              style={{ willChange: 'transform' }}
            >
              {band.art}
            </svg>
          </div>
        ))}

        {withChains && (
          <div className="absolute inset-0" style={{ transform: 'translateZ(-64px)' }}>
            <svg viewBox="-200 -200 400 400" className="h-full w-full overflow-visible">
              {strands.map(({ x, y, beads }, i) => (
                <g key={i}>
                  {Array.from({ length: beads }, (_, b) => (
                    <circle key={b} cx={x} cy={y + 12 + b * 12} r={1.9} className="fill-ink/70" />
                  ))}
                  <path
                    d={`M${x} ${y + 12 + beads * 12} q4.5 7 0 15 q-4.5 -8 0 -15 Z`}
                    className="fill-ink/80"
                  />
                </g>
              ))}
            </svg>
          </div>
        )}
      </div>
    </div>
  )
}
